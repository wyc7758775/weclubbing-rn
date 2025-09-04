import React from 'react'
import Toast from "react-native-root-toast"

import NavView from '../../../../core/NavView'

import api from "../../../../core/api"
import { comVerifyEmpty, comVerifyPrice } from '../../assets/util'
import btnNewActivity from './dataModule'
import GoodFormTemlate from '../template'

const TOAST_INSTANTS = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

export default class AddGood extends NavView {
    constructor(props) {
        super(props)
        console.log('AddGood！！！！！')
        const navParams = this.props.navigation.state.params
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
            detailPicture: [],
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
            currentWeightType: 1
        }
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
            pictureList: this.state.pictureList,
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
        console.log(this.Specification.state)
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

    renderFormTemplateView = () => {
        const formProps = {
            categoryByIndustry: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            categoryByGood: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            titleComponet: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            descriptionComponet: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            videoAndImg: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            specifucation: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            discounts: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            endTimeComponet: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            pathway: {
                getValue: (value) => {
                    console.log(value)
                }
            },
            returnMoney: {
                getValue: (value) => {
                    console.log(value)
                }
            },
        }
        const basePros = {
            activityType: this.state.activityType,
            merchantData: this.state.merchantData
        }
        const props = { ...formProps, ...basePros }

        return <GoodFormTemlate {...props} />
    }

    render() {
        return this.renderFormTemplateView()
    }
}
