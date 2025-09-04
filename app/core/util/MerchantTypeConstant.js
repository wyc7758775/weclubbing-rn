/**
 * @name: merchantTypeConstant
 * @description:
 * @Author: 梁思睿
 * @Date: 1/15/21
 */

// status:-1(不是渠道商) status:1(通过) status:2(审核中) status:3(过期) status:4(被拒) status:0(注销)
// -1待支付/0已注销/1已入驻/2待审核/3已过期
const MERCHANT_STATUS_NOT = -1;
const MERCHANT_STATUS_LOGOUT = 0;
const MERCHANT_STATUS_PSAA = 1;
const MERCHANT_STATUS_AUDIT = 2;
const MERCHANT_STATUS_PASTDUE = 3;
const MERCHANT_STATUS_FAIL = 4;

exports.MERCHANT_STATUS_NOT = MERCHANT_STATUS_NOT;
exports.MERCHANT_STATUS_PSAA = MERCHANT_STATUS_PSAA;
exports.MERCHANT_STATUS_AUDIT = MERCHANT_STATUS_AUDIT;
exports.MERCHANT_STATUS_PASTDUE = MERCHANT_STATUS_PASTDUE;
exports.MERCHANT_STATUS_FAIL = MERCHANT_STATUS_FAIL;
exports.MERCHANT_STATUS_LOGOUT = MERCHANT_STATUS_LOGOUT;

exports.STATUS_TEXT = {
    '-1': '该企业等支付',
    '0': '该企业已失效',
    '1': '企业正常',
    '2': '企业审核中，暂时不能使用该功能',
    '3': '您的企业入驻时间已到期，暂时不能使用该功能',
    '4': '该企业被拒绝'
}

exports.CHECKING_TEXT = {
    '0': '资料未完善，请尽快完善',
    '1': '审核中，请尽快完善资料',
    '2': '审核中，功能暂未开放',
    '3': '审核失败，请重新上传资料'
}

exports.CHECKING_BUTTOM_TEXT = {
    '0': '前去完善',
    '1': '前去完善',
    '2': '前去完善',
    '3': '重新上传'
}
