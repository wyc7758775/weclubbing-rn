import React from 'react'
import {
    View,
    ScrollView,
} from 'react-native'
import Toast from "react-native-root-toast"

import { CarroSelect, Cline, CInput, CVideoAndImg, CSwitch } from '../../components'
import NavView from '../../../../core/NavView'
import styles from "../../../../core/styles"
import HeadTitle from '../renders/HeadTitle'
import Divider from "../../../../component/Divider"

import Transportation from '../renders/Transportation'
import ReleaseProductButton from '../renders/ReleaseProductButton'
import Discount from '../renders/Discount'
import Specification from '../renders/Specification'
import FreightTemplate from '../renders/FreightTemplate'

import util from "../../../../core/util"
import api from "../../../../core/api"
import { comVerifyEmpty, comVerifyPrice } from '../../assets/util'
import btnNewActivity from '../add/dataModule'

const TOAST_INSTANTS = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

export default class GoodFormTemlate extends NavView {
    constructor(props) {
        super(props)
        const navParams = this.props
        const activityType = navParams && navParams.activityType
        const merchantData = navParams && navParams.merchantData
        const nowTime = new Date().getTime()
        const endTime = new Date(nowTime + 10 * 365 * 24 * 60 * 60 * 1000)
        this.state = {
            // init data
            merchantData: merchantData, // 商家信息
            eventType: activityType,
            // 行业分类
            tagName: merchantData && merchantData.tagName,
            tagCode: merchantData && merchantData.tagCode,
            // 商品分类
            categoryList: [{ code: 0, name: '未分类' }],
            // 标题和描述
            title: '',
            description: '',
            // 视频图片
            detailPictureList: [],
            swiperPicture: [],
            videoList: [],
            videoPath: '',
            // 是否分享优惠
            discountPrice: '',
            switchDiscounts: 0,
            // 截止时间
            endTime: endTime,
            isWarnTime: false,
            // 商品途径
            pathwayStr: '物流商品',
            showLine: false,
            // 运费模版信息
            logisticstempleData: {},
            currentWeightType: 1,
            // 支持退货
            returnAble: 1
        }
    }

    componentWillMount() {
        const { merchantData } = this.state
        if (api.d.user && !merchantData) {
            api.merchantInfo(api.d.user.merchantCode, (status, resultCode, message, data) => {
                if (data) {
                    let location = { id: data.merchantCityId, name: '请选择地点！', addr: data.addr, lng: data.lng, lat: data.lat }
                    this.setState({ merchantData: data, tagName: data.tagName, tagCode: data.tagCode, location: location })
                }
            })
        }
    }

    /**
     * get form data
     */
    // 1. select industry Category（获取行业分类）
    navSelectTag = () => {
        this.openView('MerchantActivityNewTagSelect', {
            select: this.selectTag,
            tagCode: this.state.tagCode,
            isShowTagCode: true
        })
    }
    selectTag = (data) => {
        const { categoryByIndustry } = this.props
        if (data) {
            this.setState({ tagCode: data.code, tagName: data.name })
            categoryByIndustry && categoryByIndustry.getValue(data.code)
        }
    }
    // 2. select goods category（选择商品分类 ）
    btnSelectCategory = () => {
        const { categoryList } = this.state
        if (api.d.user) {
            let params = {
                storeCode: api.d.user.merchantCode,
                countEvent: 0,
                excludeEmpty: 0,
                statuses: JSON.stringify([1, 2, 4])
            }
            this.openView('MerchantCardCategorySelectPage', {
                merchantCode: api.d.user.merchantCode,
                onPressAllFunc: this.changeEventType,
                categorySelectsList: categoryList,
                eventTypeParams: params,
                bSelects: true
            })
        }
    }
    changeEventType = (list) => {
        const { categoryByGood } = this.props
        this.setState({ categoryList: list })
        categoryByGood && categoryByGood.getValue(list)
    }

    detailOnSave = (arr) => {
        const { videoAndImg } = this.props
        this.setState({
            detailPictureList: arr
        })
        videoAndImg && videoAndImg.getValue({type: 'detailPictureList', data: arr})
    }
    swiperOnSave = (arr) => {
        const { videoAndImg } = this.props
        this.setState({
            swiperPicture: arr
        })
        videoAndImg && videoAndImg.getValue({type: 'swiper', data: arr})
    }
    swiperOnSaveVideo = (arr, Path) => {
        const { videoAndImg } = this.props
        this.setState({
            videoList: arr,
            videoPath: Path
        })
        videoAndImg && videoAndImg.getValue({type: 'videoList', data: arr})
    }

    onSelectDate = (data) => {
        const { endTimeComponet } = this.props
        let endTime = util.format(data, "YYYY-MM-DD HH:mm") + ":00"
        this.setState({ endTime: data, warnShowIndex: '' })
        endTimeComponet && endTimeComponet.getValue(data)
    }
    showPathLineOff = (line) => {
        const { pathway } = this.props
        let tempArray = ['到店商品', '物流商品']
        if (line > -1) {
            this.setState({
                pathwayStr: tempArray[line]
            })
        }
        this.setState({ showLine: false })
        pathway && pathway.getValue(tempArray[line])
    }
    switchSalesReturn = (isCheck) => {      
        const { returnMoney } = this.props
        let tempIsCheck = isCheck ? 1 : 0
        this.setState({
            returnAble: tempIsCheck
        })
        returnMoney && returnMoney.getValue(tempIsCheck)
    }
    onSwitchDiscounts = (isCheck) => {
        let tempIsCheck = isCheck ? 1 : 0
        this.setState({
            switchDiscounts: tempIsCheck
        })
    }
    getDiscountPrice = (e) => {
        const { discounts } = this.props
        this.setState({
            discountPrice: e
        })
        discounts && discounts.getValue(e)
    }

    /**
     * 1. verify params if correct and if require
     * 2. save address into merchant
     * 3. building new activity
     */
    verifyEmpty = () => {
        let comVerifyEmptyStatus = comVerifyEmpty({
            merchantData: this.state.merchantData,
            tagCode: this.state.tagCode,
            title: this.state.title,
            description: this.state.description,
            pictureList: this.state.swiperPicture,
            videoList: this.state.videoList,
            detailPictureList: this.state.detailPictureList,
            pathway: this.state.pathway
        })
        if (!comVerifyEmptyStatus) return

        if (!this.state.endTime) {
            this.setState({ warnShowIndex: 'endTime' })
            Toast.show('请设置截止时间', TOAST_INSTANTS)
            return false
        }
        if (this.state.endTime) {
            var endTime = new Date(this.state.endTime).getTime()
            var curTime = new Date().getTime()
            if (curTime >= endTime) {
                this.setState({ warnShowIndex: 'endTime' })
                Toast.show('截止时间必须大于当前时间', TOAST_INSTANTS)
                return false
            }
        }
        return true
    }
    verifySku = (data) => {
        // 检查金额，佣金，库存是否填写
        let checkPriceData = comVerifyPrice({
            data: data,
            priceStr: this.priceStr,
            activityType: this.activityType,
            isBatchSet: false,
            switchDiscounts: this.state.switchDiscounts,
            discountPrice: this.state.discountPrice
        })
        if (!checkPriceData.result) {
            return false;
        }
        // (1) 判断收益是否合理
        // (2) 判断运费模版重量和件数的逻辑
    }

    // 4. publish new activity
    btnNewActivity = (relateType) => {
        this.saveAddressToMerchant()

        let tempData = { ...this.state, ...this.receivingParams(), ...this.skuParams() }

        btnNewActivity({ data: tempData, relateType: relateType, callBackFn: this.btnNewActiveTy })
    }
    receivingParams = () => {
        const addressData = this.receiveAddressRdf.backAddress()
        if (addressData) {
            return {
                addressData
            }
        } else {
            return {}
        }
    }
    skuParams = () => {
        const { specifucation } = this.props
        specifucation && specifucation.getValue(this.Specification.state)
        
        return this.Specification.state
    }
    saveAddressToMerchant = () => {
        const params = this.receivingParams()
        api.merchant_address_save(params)
    }
    btnNewActiveTy = () => {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        } else {
            this.exitView();
        }
    }
    formItemView(children, hidden) {
        return (
            <View style={{ display: hidden ? 'none' : 'flex' }}>
                {children}
                <Divider background={'#eeeeee'} />
            </View>
        )
    }

    renderContainer() {
        const {
            tagName, categoryList, title, description,
            detailPictureList, swiperPicture, videoList,
            videoPath, endTime, isWarnTime, pathwayStr,
            showLine, returnAble, switchDiscounts, discountPrice, eventType
        } = this.state

        const { categoryByIndustry, categoryByGood, titleComponet, descriptionComponet, discounts, endTimeComponet, pathway, returnMoney  } = this.props

        return (
            <React.Fragment>
                {/* 分类 */}
                {this.formItemView(<CarroSelect name={'行业分类'} inputType={'line'} value={tagName} onPress={() => this.navSelectTag()} />, categoryByIndustry.hidden)}
                {this.formItemView(<CarroSelect name={'商品分类'} inputType={'category'} value={categoryList} onPress={() => this.btnSelectCategory()} />, categoryByGood.hidden)}
                <Cline />
                {/* 标题和描述 */}
                {this.formItemView(
                    <CInput
                        name={'标题'} placeholder={'例如：韩版复古皮鞋，新潮时尚款'} value={title}
                        onChangeText={(value) => {
                            this.setState({ title: value })
                            titleComponet && titleComponet.getValue(value)
                        }} />, titleComponet.hidden)}
                {this.formItemView(
                    <CInput
                        name={'描述'} isAuto={true} placeholder={'例如：货源详情说明等(选填)'} value={description}
                        onChangeText={(value) => {
                            this.setState({ description: value })
                            descriptionComponet && descriptionComponet.getValue(value)
                        }} />, descriptionComponet.hidden)}
                <Cline />
                {/* 视频图片 videoList - detailPictureList - swiperPicture */}
                <CVideoAndImg
                    detailPictureList={detailPictureList} detailOnSave={(arr) => this.detailOnSave(arr)}
                    swiperPicture={swiperPicture} swiperOnSave={(arr) => this.swiperOnSave(arr)}
                    videoList={videoList} videoPath={videoPath} swiperOnSaveVideo={(arr, Path) => this.swiperOnSaveVideo(arr, Path)} />
                <Cline />
                {/* sku：由于逻辑多，为了能够独立模块，通过refs来获取它的值 */}
                <Specification pathway={pathwayStr} eventType={eventType} discountPrice={discountPrice} switchDiscounts={switchDiscounts} ref={(ref) => this.Specification = ref} />
                <Cline />

                {/* 是否有分享优惠券 */}
                {this.formItemView(<Discount switchDiscounts={switchDiscounts} discountPrice={discountPrice} onSwitchDiscounts={this.onSwitchDiscounts} getDiscountPrice={this.getDiscountPrice} />, discounts.hidden)}
                {/*  设置截止时间  */}
                {this.formItemView(<CarroSelect name={'设置截止时间'} inputType={'time'} onSelectDate={this.onSelectDate} value={endTime} isWarn={isWarnTime} />, endTimeComponet.hidden)}
                {/*  商品途径  */}
                {this.formItemView(<CarroSelect name={'商品途径'} inputType={'switchLine'} onPress={() => this.setState({ showLine: true })}
                    switchLine={this.showPathLineOff} value={pathwayStr} showLine={showLine} />, pathway.hidden)}
                {/* 到店自提地址 */}
                {this.formItemView(<Transportation addressRef={(ref) => this.receiveAddressRdf = ref}/>, pathwayStr !== '到店商品')}
                {/*  运费模版 */}
                {this.formItemView(<FreightTemplate />, pathwayStr !== '物流商品')}
                {/*  支持退款  */}
                {this.formItemView(<CSwitch name={'支持退款'} value={returnAble} onCheckChangeListener={this.switchSalesReturn} />, returnMoney.hidden)}
                {/*  发布新建/保存草稿箱  */}
                <ReleaseProductButton onPress={this.btnNewActivity} />
            </React.Fragment>
        )
    }

    render() {
        const { eventType } = this.state
        return (
            <View style={[styles.container]}>
                <HeadTitle type={eventType} />
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    {this.renderContainer()}
                </ScrollView>
            </View>
        )
    }
}
