//判断是否为亮色
exports.unIncomeStatusText = (status) => {
    let bgColor = global_mainColor.mainColorOpacityBg;
    let textColor = global_mainColor.mainColor;
    if(status != null && status != undefined){
        switch (status) {
            case 0:
                bgColor = '#F6F6F6'
                textColor = '#808080'
                break;
            case -1:
                bgColor = '#FF6F0016'
                textColor = '#FF6F00'
                break;
            case 1:
                bgColor = global_mainColor.mainColorOpacityBg
                textColor = global_mainColor.mainColor
                break;
            default:
                break;
        }
    }
    return {bgColor:bgColor,textColor:textColor};
}