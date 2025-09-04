import util from "../../core/util"

export function numberToTenThousand(number) {
    return number
    // 暂时不用自己处理
    let tempNumber = Number(number)
    if (tempNumber > 10000 || tempNumber === 10000) {
        let string = tempNumber / 10000
        return  `${string}万`
    } else {
        return `${tempNumber}`
    }
}
/**
 * 转换商品列表接口
 * @array 商品列表
 * */
export function fillterProjectData(array) {
    let tempObj = {}
    let tempArray = []
    array.map((item, index) => {
        tempObj = {
            title: item.title,
            url: item.merchant.bgUrls && item.merchant.bgUrls.length > 0 ? item.merchant.bgUrls[0]: ''
        }
        tempArray.push(tempObj)
    })
    return tempArray
}

/**
 * 判断是否有视频 业务函数 - 通用 点击 -> { empty, filterArray,  }
 * */
export function isHasVideo (fileJson) {
    try {
        const file = JSON.parse(fileJson)
        let imgSwiperList = file.illustration
        let videoUrl = ''
        if ( util.isVideo(imgSwiperList[imgSwiperList.length - 1])) {
            videoUrl = imgSwiperList[imgSwiperList.length - 1]
            imgSwiperList.splice(imgSwiperList.length - 1, 1)
        }
        return {
            videoUrl: videoUrl,
            imgSwiperList: imgSwiperList
        }
    } catch (e) {
        return {
            videoUrl: '',
            imgSwiperList: []
        }
    }

}

/**
 * 过滤整理项目数组并进行渲染
 * */
export function fillerProjectArray(array) {
    try {
        let menus = []
        let content = []
        array.map((item, index) => {
            let url = JSON.parse(item.fileJson).illustration[0]
            let entry = item.orderRealEstateAttach.estateExpandModules.length > 0?  item.orderRealEstateAttach.estateExpandModules[0].entry? item.orderRealEstateAttach.estateExpandModules[0].entry: []: []
            let orderData = item.orderRealEstateAttach
            let tempMenusObj = {
                name: item.title? item.title: '',
                url: url
            }
            let tempContentObj = {
                name: item.title,
                minProPrice: orderData.price,
                sellingPriceType: orderData.sellingPriceType, // 价格类型
                address: orderData.address? orderData.address: '暂无',
                type: entry[1]?  entry[1].details: '',
                // 列表预览信息
                area: orderData.buildingArea? orderData.buildingArea: 0, // 1. 建筑面积
                preType: orderData.type? orderData.type: '住宅', // 2. 类型
                preUnitDesc: orderData.unitDesc? orderData.unitDesc: '暂无', // 3. 户型
                roomArea: entry[2]? entry[2].details: '',
                url: url,
                id: orderData.id,
                aroundId: orderData.estateSurroundingInfos && orderData.estateSurroundingInfos.length > 0 ?  orderData.estateSurroundingInfos[0].id: '',
                lat: orderData.lat,
                lng: orderData.lng,
                typeCode: item.typeCode,
                eventCode: item.code,
                entry: entry,
                estateStatus: orderData.estateStatus? orderData.estateStatus === 1? '在售': '待售': '暂未定'
            }
            menus.push(tempMenusObj)
            content.push(tempContentObj)
        })
        return {
            menus: menus,
            content: content
        }
    } catch  (e) {
        return {
            menus: [],
            content: []
        }
    }
}
/**
 * 古里古怪的字符串转数组
 * */
export function arrayByFillerString(stringValue) {
    stringValue.substring(0, stringValue.lenght - 1)
    stringValue.substring(0, 0)
    stringValue = stringValue.replace("[", "")
    stringValue = stringValue.replace("]", "")
    let tempArray = stringValue.split(',')
    return tempArray
}
