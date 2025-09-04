import util from "../../../core/util";

export const overDueByInfoStatus = (data) => {
    const { info, typeName } = data
    let eventStatus = info.status
    if (typeName === "event") {
        const { status, productStatus, merchantStatus } = info
        eventStatus = (status === 1 && productStatus === 1 && merchantStatus === 1) || 0
    } else if (typeName === 'company') {
        const { status, hidden } = info
        eventStatus = (status === 1 && hidden === 0) || 0
    } else if (typeName === 'news') {
        const { status } = info
        eventStatus = status === 1 || 0
    }
    return eventStatus
}

export const  getFileUrls = (json, fileUrls) => {
    let imgUrls = []
    if (fileUrls) {
        imgUrls = fileUrls
    }
    if (json) {
        let jsonDataArr = util.jsonParse(json)
        if (jsonDataArr && jsonDataArr.length > 0) {
            for (var i = 0; i < jsonDataArr.length; i++) {
                if (jsonDataArr[i].type == 'image' && util.isImage(jsonDataArr[i].value)) {
                    imgUrls.push(jsonDataArr[i].value)
                } else if (jsonDataArr[i].type == 'video') {
                    fileUrls.push(util.videoShotImg(jsonDataArr[i].value))
                } else if ((jsonDataArr[i].type == 'image' && util.isVideo(jsonDataArr[i].value))) {
                    imgUrls.push(jsonDataArr[i].image)
                } else if (jsonDataArr[i].type == 'link') {
                    imgUrls.push(jsonDataArr[i].image)
                } else if (jsonDataArr[i].type == 'web' && jsonDataArr[i].value && jsonDataArr[i].value.value && jsonDataArr[i].value.image) {
                    // web类型是旧数据,3d全景图地址
                    imgUrls.push(jsonDataArr[i].value.image)
                }
            }
        }
    }
    return imgUrls
}
