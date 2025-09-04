import service from '../../assets/api'
import util from '../../../../core/util'
import { getProductType } from '../../assets/util'
import api from '../../../../core/api'
import Toast from "react-native-root-toast"
const TOAST_INSTANTS = {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, animation: true}

let state = {}
let stateRelateType = null

const btnNewActivity = async ({ data, relateType, callBackFn }) => {
    try {
        const { eventType } = data
        state = data
        stateRelateType = relateType

        const params = packageParams()
        const keyUrl = getKeyUrl(eventType)
        const resData = await service[keyUrl](params)
        console.log('新建结果：', resData)
        if (resData) {
            callBackFn()
            DeviceEventEmitter.emit('ActivityNewSuccess')
        }
    } catch (e) {
        console.warn(e)
        Toast.show('请联系管理员', TOAST_INSTANTS)
    }
}

function packageParams() {
    return { ...basicsParams(), ...getCategoryCodes(), ...skuParams(), ...receivingParams() }
}

function basicsParams() {
    const { detailPictureList, swiperPicture, videoList, title, description, tagCode, tagName,  endTime, returnAble, pathway, merchantData } = state

    const draft = stateRelateType === '发布新建' ? 0 : 1

    const illustration = []
    swiperPicture.map(item => {
        if (item.length > 0) {
            illustration.push(item)
        }
    })
    videoList.map(item => {
        illustration.push(item)
    })
    const fileUrls = { illustration: illustration, longPicture: detailPictureList }
    const eventFileJson = JSON.stringify(fileUrls)
    const productFileJson = eventFileJson

    const nowTime = new Date().getTime();
    const startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00"
    const formatEndTime = util.format(new Date(endTime), "YYYY-MM-DD HH:mm") + ":00"

    const { productTypeCode, addressType } = getProductType(pathway)
    const { address, lng, lat } = getAddress()

    return {
        draft,
        eventFileJson,
        productFileJson,
        title,
        description,
        tagCode,
        tagName,
        startTime,
        endTime: formatEndTime,
        returnAble,
        autoDrawback: 1,
        productTypeCode,
        addressType,
        address, lng, lat,
        numPerUser: 0,
        storeCode: merchantData.code,
    }
}

function getAddress() {
    const { location, merchantData, pathway, addressData } = state

    let address = location.addr
    let curLng = location.lng
    let curLat = location.lat

    let receiveAddressSubmitData = null

    if (pathway === '到店商品') {
        address = merchantData.addr
        curLng = merchantData.lng
        curLat = merchantData.lat
        if (addressData) {
            const { provinceName, provinceCode, cityName, cityCode, areaName, areaCode, street, linkman, phone, lng, lat } = addressData
            address = provinceName + cityName + areaName + street
            curLng = lng
            curLat = lat

            receiveAddressSubmitData = {
                provinceName, provinceCode, cityName, cityCode, areaName, areaCode, street, linkman, phone, lng: curLng, lat: curLat
            }
        }
    }


    return {
        address, curLng, curLat, receiveAddressSubmitData
    }
}

function getCategoryCodes() {
    const { categoryList } = state
    if (!categoryList) {
        return {}
    }

    let categoryCodes = null
    let bIsNoneCategory = false
    for (var i = 0; i < categoryList.length; i++) {
        if (categoryList[i].code === 0) {
            bIsNoneCategory = true
            break
        }
        categoryCodes.push(categoryList[i].code)
    }
    if (!bIsNoneCategory) {
        categoryCodes = JSON.stringify(categoryCodes)
    }

    return {
        categoryCodes
    }
}

function receivingParams() {
    const { address, lng, lat, receiveAddressSubmitData } = getAddress()
    if (!receiveAddressSubmitData) {
        return {}
    }
    let merchantAddrParams = {
        ...receiveAddressSubmitData, ...{
            merchantCode: api.d.user.merchantCode,
            addressStr: address,
            lng,
            lat,
        }
    }

    api.merchant_address_save(merchantAddrParams)

    let tempParams = JSON.parse(JSON.stringify(merchantAddrParams))
    delete tempParams.addressStr
    delete tempParams.merchantCode

    return tempParams
}

function skuParams() {

    const { customSkuArr, eventType, switchDiscounts, discountPrice, logisticstempleData,
        price, stock, weight, currentWeightType, referencePrice
    } = state

    let skuArr = []

    customSkuArr.map(item => {
        const comItem = {
            price: util.yuan2fen(item.price),
            stock: item.stock,
            productSpecs: item.productSpecs,
            url: item.url,
            referencePrice: util.yuan2fen(item.referencePrice)
        }
        let inrewardItem = {}
        let universalRebateItem = {}
        if (eventType === 'inreward') {
            inrewardItem = {
                bonus: util.yuan2fen(item.bonus),
                managerBonus: util.yuan2fen(item.managerBonus)
            }
        }
        if (eventType === 'universalRebate') {
            universalRebateItem = {
                bonus: util.yuan2fen(item.universalRebate_bonus)
            }
        }
        if (switchDiscounts) {
            let discountPriceFen = parseFloat(discountPrice)
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen)
            comItem.discountPrice = discountPriceFen
        }

        if (logisticstempleData) {
            const chargeType = logisticstempleData.chargeType // '1' / '2'
            comItem.weight = chargeType === 1 ? util.kg2g(item.weight) : '1'
        }

        skuArr.push({ ...comItem, ...inrewardItem, ...universalRebateItem })
    })

    if (skuArr.length === 0) {
        let priceFen = parseFloat(price)
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen)

        let discountPriceFen = parseFloat(discountPrice)
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen)

        let weightG = parseFloat(weight)
        weightG = isNaN(weightG) ? 0 : ((currentWeightType === 1 && util.kg2g(weightG)) || '1')

        let tempSkuItem = {
            price: priceFen,
            stock: parseInt(stock),
            url: '',
            productSpecs: [{ specCode: 'default', value: '默认' }],
            referencePrice: util.yuan2fen(referencePrice),
            weight: weightG
        }

        if (switchDiscounts) {
            tempSkuItem.discountPrice = discountPriceFen
        }

        if (this.activityType == 'inreward') {
            let managerBonusFen = parseFloat(state.managerBonus)
            managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen)

            let bonus = parseFloat(state.inreward_bonus)
            bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus)

            tempSkuItem.bonus = bonus
            tempSkuItem.managerBonus = managerBonusFen
        }
        if (this.activityType == 'universalRebate') {
            let bonus = parseFloat(state.universalRebate_bonus)
            bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus)
            tempSkuItem.bonus = bonus
        }

        skuArr.push(tempSkuItem)
    }

    return {
        skus: JSON.stringify(skuArr)
    }
}

function getKeyUrl(eventType) {
    const tempUrl = [
        {
            name: 'original',
            value: 'addOriginalSku'
        }, {
            name: 'universalRebate',
            value: 'addRebateSku'
        }, {
            name: 'inreward',
            value: 'addInternalSku'
        }
    ]
    const keyUrl = tempUrl.find(item => { return item.name === eventType }).value

    return keyUrl
}

export default btnNewActivity
