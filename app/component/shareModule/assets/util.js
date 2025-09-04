import * as util from "../../../core/util"
import api from "../../../core/api"
import { DEFAULT_IMAGE } from './contants'

export const getResImageInLearning = (imgUrl) => {
    let image = imgUrl? imgUrl: DEFAULT_IMAGE
    // 先判断是否是视频，再看图片是否是很大
    if (util.isVideo(imgUrl)) {
        let tempImage = this.videoDesUri? this.videoDesUri: imgUrl
        image = api.toSource(util.videoShotImg(tempImage)).uri
    } else {
        if (this.shareType === "PYQ" || this.shareType === "Url") {
            let zoonArea = this.getImageOutMax? 'resizeImgUnResize': 'resizeImg'
            image = util[zoonArea](imgUrl, 150, 150, "fill")
        } else {
            let zoonArea = this.getImageOutMax? 'resizeImgUnResize': 'resizeImg'
            image = util[zoonArea](imgUrl, 500, 400, "fill")
        }
    }
    return image
}
