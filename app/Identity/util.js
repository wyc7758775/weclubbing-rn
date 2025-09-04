/**
 * 身份认证状态text
 * @param data
 */
exports.idCardStatusText = function (data) {
    let status = data && data.status ? data.status : -1;
    let text = '未认证';
    if(status == 2){
        text = '已认证'
    }else if(status == 1){
        text = '审核中'
    }else if(status == 0) {
        text = '审核不通过'
    }else{
        text = '未认证'
    }
    return text;
}


/**
 * 营业执照状态text
 * @param data
 */
exports.licenseStatusText = function (data) {
    let status = data && data.status ? data.status : -1;
    let text = '未认证';
    if(status == 2){
        text = '已认证'
    }else if(status == 1){
        text = '审核中'
    }else if(status == 0) {
        text = '审核不通过'
    }else{
        text = '未认证'
    }
    return text;
}