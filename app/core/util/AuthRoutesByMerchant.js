import Toast from "react-native-root-toast";
import { DeviceEventEmitter } from 'react-native';
import api from '../api';
import CheckinConstant from "../../merchantCheckin/CheckinConstant";
import MerchantTypeConstant from "./MerchantTypeConstant"

const TOAD_OPTION = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

/**
 * 工作台路由跳转的权限
 */
// 0. 企业状态正在获取中
// 1. 是否已经被客户下架
// 2. 企业当前的状态
// 3. 企业入驻流程是否完成
function AuthInRoutes() {

    this.isAuth = {
        status: true,
        data: '获取成功',
        contentText: '',
        sureText: ''
    }
    this.merchantAuthData = null

    this.initData = (initVal) => {
        this.merchantAuthData = initVal
        this.isAuth = {
            status: true,
            data: '获取成功',
            contentText: '',
            sureText: ''
        }
    }

    this.getAuthInRoutes = () => {
        const b1 = this.isGetMerchantInfo()
        const b2 = this.isHidden()
        const b3 = this.isMerchantTypeStatus()
        const b4 = this.isDataStatus()

        this.isAuth.status = b1 && b2 && b3 && b4
        // console.log(b1 + b2 + b3 + b4)
        return this.isAuth
    }

    this.isGetMerchantInfo = () => {
        console.log(this.merchantAuthData)
        if (this.merchantAuthData === null) {
            Toast.show('企业数据获取中！', TOAD_OPTION)
            return false
        } else if (this.merchantAuthData === undefined) {
            Toast.show('企业数据获取失败！', TOAD_OPTION)
            return false
        }

        return true
    }

    this.isHidden = () => {
        const { hidden } = this.merchantAuthData
        if (hidden === 1) {
            this.isAuth.data = '客服下架'
            return false
        }

        return true
    }

    this.isMerchantTypeStatus = () => {
        const { merchantTypeStatus } = this.merchantAuthData
        const { STATUS_TEXT } = MerchantTypeConstant
        if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
            return true
        }
        this.isAuth.data = '当前企业的状态不对'
        Toast.show(STATUS_TEXT[merchantTypeStatus], TOAD_OPTION)
        return false

    }
    
    /** 
     * @dataStatus 资质状态 @statusAudit 审核状态
     * */ 
    this.isDataStatus = () => {
        const { merchantTypeStatus, merchantTypeAudit, statusAudit, dataStatus } = this.merchantAuthData 
        const { CHECKING_TEXT, CHECKING_BUTTOM_TEXT } = MerchantTypeConstant
        let currentStatus = 0
        const TEMPARRAY = [MerchantTypeConstant.MERCHANT_STATUS_PSAA, MerchantTypeConstant.MERCHANT_STATUS_PASTDUE] // 1 - 3
        const CHEKINARRAY = [CheckinConstant.auditStatusProgress, CheckinConstant.auditStatusNot] // 2 - 0
        
        if (TEMPARRAY.includes(merchantTypeStatus) && dataStatus === CheckinConstant.auditStatusPass) {
            return true
        }
        if (TEMPARRAY.includes(merchantTypeStatus) ) {
            if ( dataStatus == CheckinConstant.auditStatusNot) {
                currentStatus = 0
                this.isAuth.data = '企业资料问题'
                this.isAuth.contentText = CHECKING_TEXT[currentStatus]
                this.isAuth.sureText = CHECKING_BUTTOM_TEXT[currentStatus]
                return false
            } 

            return true
        }
        if (!merchantTypeAudit) return false

        if (CHEKINARRAY.includes(statusAudit)) {
            if (dataStatus == CheckinConstant.auditStatusNot) {
                currentStatus = 1
            } else {
                currentStatus = 2
            }
        } else if (statusAudit == CheckinConstant.auditStatusFail) {
            currentStatus = 3
        }
        console.warn('4')
        this.isAuth.data = '企业资料问题'
        this.isAuth.contentText = CHECKING_TEXT[currentStatus]
        this.isAuth.sureText = CHECKING_BUTTOM_TEXT[currentStatus]
        return false
    }

    this.isCanEnterVontinuation = (payStepInfo) => {
        const { merchantTypeStatus } = this.merchantAuthData

        if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_LOGOUT) {
            Toast.show('企业已注销！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            return false
        }

        if (merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_NOT && !payStepInfo) {
            return false
        }
        return true
    }

    this.isCanContinuation = (payStepInfo) => {
        const b1 = this.isGetMerchantInfo()
        const b3 = this.isCanEnterVontinuation(payStepInfo)
        const b4 = this.isDataStatus()
        this.isAuth.status = b1 && b3 && b4
        console.log(b1, b3, b4)
        return this.isAuth
    }
}


export default new AuthInRoutes()