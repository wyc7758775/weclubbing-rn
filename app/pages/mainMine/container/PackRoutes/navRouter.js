import React from 'react'
import { AlertIOS, Platform, DeviceEventEmitter } from 'react-native'
import Toast from "react-native-root-toast"
import { connect } from "react-redux"
import NavView from '../../../../core/NavView'
import ModelAlert from "../../../../component/ModelAlert";
import AuthInMerchant from '../../../../core/util/AuthRoutesByMerchant'

import TipsInCustomerService from './TipsInCustomerService'
import api from '../../../../core/api'
import service from '../../../goodsManage/assets/api'
import util from '../../../../core/util'
import checkinApi from "../../../../merchantCheckin/services/checkinApi"
import CheckinConstant from "../../../../merchantCheckin/CheckinConstant"
import MerchantTypeConstant from "../../../../core/util/MerchantTypeConstant"
import MerchantTypePermission from "../../../../core/util/MerchantTypePermission";
import ShortVideoUtil from "../../../../shortVideo/ShortVideoUtil"
import PopupTips from '../../../../component/PopupTips'
import AlertAndroid from './AlertAndroid'
import imUtil from '../../../../message/util/imUtil'
import MessagePushServiceReceive from '../../../../noticemessege/MessagePushServiceReceive'
import liveUtil from "../../../../liveplay/liveUtil";

class NavRouter extends NavView {
    constructor(props) {
        super(props)
        if (props.getRef) {
            props.getRef(this)
        }
        this.selfPrimision = 1
        this.state = {
            isShowCheckTips: false,
            reason: '',
            tags: [],
            payStepInfo: null, isShowAlertAndroid: false
        }
    }

    componentDidMount() {
        this.apiGetMerchantInfoConfig()
        this.apiGetCheckinStatus()
        api.merchantTagList(api.d.user.merchantCode, (status, resultCode, message, data) => {
            if (data) {
                const isOffice = util.IsOfficeMerchant(data[0].tagCode)
                this.setState({ tags: data, isOffice: isOffice })
            }
        })
    }

    apiGetMerchantInfoConfig = async () => {
        if (this.props.MerchantInfoReducer && this.props.MerchantInfoReducer.merchantType === 'branchStore') {
            try {
                const data = await service.allBrachStoreList({ merchantCode: api.d.user.merchantCode }) // ! 根据需求最新的更改。这里只需要传自己的code就可以了 。
                if (data) {
                    // this.selfPrimision = data.value
                    global_isHasAuthNewGood = data.value
                }
            } catch (erro) {
            }
        }
    }

    apiGetCheckinStatus = () => {
        checkinApi.merchantPayStepInfo(null,
            (status, resultCode, message, data) => {
                // console.log('获取姐的支付状态的类型值： ', data, message)
                if (data) {
                    this.setState({ payStepInfo: data });
                } else {
                    this.setState({ payStepInfo: null });
                }
            }
        )
    }

    auth = () => {
        // console.log('企业信息：', this.props.MerchantInfoReducer)
        if (!this.props.MerchantInfoReducer) {
            Toast.show('企业信息为空，请先入驻哦', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            // util.merchantCheckInPage()
            return
        }
        AuthInMerchant.initData(this.props.MerchantInfoReducer)

        const autoRes = AuthInMerchant.getAuthInRoutes()
        if (autoRes.status) return true
        // console.log('返回的问题', autoRes)
        // 1. 客户下架要弹窗提示
        if (autoRes.data === '客服下架') {
            this.setState({
                isShowCheckTips: true,
                reason: this.props.MerchantInfoReducer.reason || '无'
            })
        }
        // 2. 企业信息没有完成
        else if (autoRes.data === '企业资料问题') {
            if (this.alertRef) {
                this.alertRef.show({
                    description: autoRes.contentText, onPressSure: () => {
                        this.openView('MerchantInfoAuditEdit')
                    }, sureText: autoRes.sureText
                })
            }
        }

    }
    // todo: 啥玩意儿，365企业的话就跳转到名片的编辑当中
    navMerchantInfoAuditEdit = () => {
        const currentMerchantInfo = this.props.MerchantInfoReducer
        if (currentMerchantInfo && currentMerchantInfo.merchantTypeStatus === MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
            Toast.show('企业已过期，不能编辑企业信息', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            return;
        }
        this.openView('MerchantInfoAuditEdit');
    }

    navStartLive = () => {
        const { MerchantInfoReducer } = this.props;
        if (!this.auth()) return
        if (MerchantInfoReducer) {
            if (MerchantInfoReducer.status == MerchantTypeConstant.MERCHANT_STATUS_NOT) {
                Toast.show('名片所属企业待支付', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (MerchantInfoReducer.status == MerchantTypeConstant.MERCHANT_STATUS_LOGOUT) {
                Toast.show('名片所属企业已失效', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (MerchantInfoReducer.status == MerchantTypeConstant.MERCHANT_STATUS_AUDIT) {
                Toast.show('企业审核中，暂时不能使用该功能', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (MerchantInfoReducer.status == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
                Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
            } else if (MerchantInfoReducer.status == MerchantTypeConstant.MERCHANT_STATUS_FAIL) {
                Toast.show('名片所属企业被拒绝', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (MerchantInfoReducer.merchantType == '365store' && !(api.d.user && api.d.user.assetMark && (api.d.user.assetMark === 'data_analysis'))) {
                if (this.alertRef) {
                    this.alertRef.show({
                        title: '温馨提示',
                        description: '请升级您的企业，才能使用直播和视频广场功能',
                        sureText: '前去升级',
                        onPressSure: () => {
                            util.merchantUpgradePage({ merchantData: MerchantInfoReducer });
                        }
                    })
                }
            } else {
                // 跳转视频直播
                if (MerchantTypePermission.hasPersisionShortVideo(MerchantInfoReducer.merchantType)) {
                    //短视频，直播二合一
                    ShortVideoUtil.openShortVideoManager();
                }else {
                    // 跳转视频直播
                    liveUtil.openLiveRoom(MerchantInfoReducer)
                }
            }
        }
    }

    navProductManage = () => {
        if (!this.auth()) return
        // todo: 替换小冷全局变量的商家类型
        // if (api.d.user && api.d.user.merchantType === CheckinConstant.personal365 || api.d.user.merchantType === CheckinConstant.personal365store) {
        //     this.openView('PageSelfGoods', { showTitle: true })
        //     return
        // }
        if (!!Number(this.selfPrimision)) {
            this.openView('GroupGoodsManagement')
            return
        }
    }
    is365Merchant = (text = '品牌店') => {
        if (api.d.user && api.d.user.merchantType === '365') {
            Toast.show(`升级到${text}开放使用!`, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }
        return api.d.user && api.d.user.merchantType === '365'
    }
    navGoodsManage = () => {
        if (!this.auth()) return
        if (this.is365Merchant()) return;
        this.openView('MerchantsChannelSourceManagement');
    }
    navMerchantOrderManager = () => {
        if (!this.auth()) return
        this.openView('MerchantOrderManager')
    }

    navMerchantNewsAdd = () => {
        if (!this.auth()) return
        this.openView('MerchantNewsAdd')
    }

    navFolder = () => {
        if (!this.auth()) return
        this.openView('FolderIndex')
    }

    navMerchantNewsManager = () => {
        if (!this.auth()) return
        const currentMerchantInfo = this.props.MerchantInfoReducer
        if (currentMerchantInfo) {
            this.openView('MerchantNewsManager',
                {
                    tagCode: this.state.tags[0] ? this.state.tags[0].tagCode : null,
                    code: currentMerchantInfo.code,
                    type: 'all'
                })
        }
    }

    navOpenSoldoutDetail = () => {
        this.openView('MerchantHiddenDetail')
        this.setState({ isShowCheckTips: false })
    }

    navFreightList = () => {
        if (!this.auth()) return
        this.openView('FreightList')
    }

    navMerchantsChannelCooperator = () => {
        if (!this.auth()) return
        // if (this.is365Merchant()) return;
        this.openView('MerchantsChannelCooperator')
    }

    navTeamManageIndex = () => {
        if (!this.auth()) return
        if (this.is365Merchant('品牌店')) return;
        this.openView("TeamManageIndex", { merchantInfo: this.props.MerchantInfoReducer })
    }
    navEnterpriseQrCode = () => {
        if (!this.auth()) return
        this.openView('EnterpriseQrCode', {
            userId: api.d.user.id,
            merchantCode: api.d.user.merchantCode,
            routerKey: '订单核销码',
            subText: '用户扫一扫订单核销二维码'
        })
    }
    navEnterpriseQrCodeByMerchant = () => {
        if (!this.auth()) return
        this.openView('EnterpriseQrCode', { data: this.props.MerchantInfoReducer });
    }

    //  入驻，续费的权限判断
    enterMerchantAuth = () => {
        AuthInMerchant.initData(this.props.MerchantInfoReducer)
        const autoRes = AuthInMerchant.isCanContinuation(this.state.payStepInfo)
        console.log(autoRes)
        if (autoRes.status) return true

        // 1. 客户下架要弹窗提示
        if (autoRes.data === '客服下架') {
            this.setState({
                isShowCheckTips: true,
                reason: this.props.MerchantInfoReducer.reason || '无'
            })
        }
        // 2. 企业信息没有完成
        else if (autoRes.data === '企业资料问题') {
            if (this.alertRef) {
                this.alertRef.show({
                    description: autoRes.contentText, onPressSure: () => {
                        this.openView('MerchantInfoAuditEdit')
                    }, sureText: autoRes.sureText
                })
            }
        }
    }
    // 货源广场
    navGroupCommanderSourcePlaza = () => {
        if (!this.auth()) return
        this.openView('GroupCommanderSourcePlaza')
    }
    // 企业续费
    navMerchantRenew = () => {
        if (!this.enterMerchantAuth()) return
        console.warn(this.state.payStepInfo)
        // 判断是否有未支付完成的入驻，升级，续费订单
        if (this.state.payStepInfo) {
            if (this.state.payStepInfo.status !== 1) {
                if (this.alertRef) {
                    this.alertRef.show({
                        title: '通知',
                        description: '存在进行中的续费/升级线上缴纳，请完成缴费或终止缴费',
                        onPressSure: this.stepTypeJumpPage,
                        sureText: '前往查看',
                        sureTextColor: '#37424D',
                        cancelTextColor: '#37424D',
                    })
                }
                return
            }
        }
        util.merchantRenewPage()

    }
    navMerchantUpgrade = () => {
        if (!this.enterMerchantAuth()) return

        const { natureSrc, merchantTypeStatus } = this.props.MerchantInfoReducer
        // 个人入驻不能升级
        if (natureSrc == 0) {
            if (this.alertRef) {
                this.alertRef.show({
                    title: '温馨提示',
                    description: '个人企业不允许升级品牌厂家，请在企业信息中修改入驻类型',
                    sureText: '前去修改',
                    onPressSure: () => {
                        this.openView('MerchantInfoAuditEdit')
                    }
                })
            }
            return
        }
        // 判断是否有未支付完成的入驻，升级，续费订单
        if (this.state.payStepInfo) {
            if (this.state.payStepInfo.status !== 1) {
                if (this.alertRef) {
                    this.alertRef.show({
                        title: '通知',
                        description: '存在进行中的续费/升级线上缴纳，请完成缴费或终止缴费',
                        onPressSure: this.stepTypeJumpPage,
                        sureText: '前往查看',
                        sureTextColor: '#37424D',
                        cancelTextColor: '#37424D',
                    })
                }
                return
            }
        }

        if (merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_AUDIT) {
            Toast.show('请等待审核通过', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            util.merchantUpgradePage({ merchantData: this.props.MerchantInfoReducer });
        }
    }

    // 未完成的支付跳转
    stepTypeJumpPage = () => {
        if (this.state.payStepInfo) {
            if (this.state.payStepInfo.status !== 1) {
                if (this.state.payStepInfo.stepType == CheckinConstant.stepDeposit) {
                    Toast.show('您有未支付的线下支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.openView('CorporateAccountInformation')
                }
                if (this.state.payStepInfo.stepType == CheckinConstant.stepOfflineOnce) {
                    Toast.show('您有未支付的线下支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.openView('CorporateAccountInformation')
                }
                if (this.state.payStepInfo.stepType == CheckinConstant.stepOnlineMore) {
                    Toast.show('您有未完成的线上支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    this.openView('PaymentStepInfo')
                }
            }
        }
    }

    // 注销企业
    navLogoutMerchant = () => {
        if (this.noticeTip) {
            this.noticeTip.subRedContent("注意：付费入驻企业注销后入驻时间将被取消，入驻费不予退回，且不可恢复！");
            this.noticeTip.show("注销企业", "注销企业不可逆，请谨慎操作，注销后企业数据、企业相关内容将被清除！", "取消", "确定", this.btnCheckoutCaptchaRequest, () => {
                this.noticeTip.close();
            })
        }
    }

    btnCheckoutCaptchaRequest = () => {
        api.bizMerchantCheckoutCaptcha(this.loadCaptchaSuccess, this.loadCaptchaError);
    }

    loadCaptchaSuccess = () => {
        if (Platform.OS === 'ios') {
            AlertIOS.prompt('请输入验证码', '验证码已通过短信形式发送至您的手机，请耐心等待',
                [
                    {
                        text: '取消',
                        onPress: () => console.log('Cancel Pressed'), style: 'cancel'
                    },
                    {
                        text: '确定',
                        onPress: text => this.AlertDetermine(text)
                    },
                ])

        } else {
            this.setState({ isShowAlertAndroid: true });
        }
    }

    loadCaptchaError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    AlertDetermine = (text) => {
        api.bizMerchantCheckout(text, this.CheckoutloadSuccess, this.CheckoutloadError);
    }

    CheckoutloadSuccess = (status, resultCode, message, data) => {
        this.setState({
            isShowAlertAndroid: false
        })
        imUtil.dissolutionChatting()
        DeviceEventEmitter.emit('MainCardRefresh', null)
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        api.profile()
        MessagePushServiceReceive.messageReq()
    }

    CheckoutloadError = (status, resultCode, message, data) => {
        Toast.show('取消入驻失败 ' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }

    render() {
        return (
            <React.Fragment>
                <ModelAlert
                    backgroundColor={'rgba(1, 1, 1, 0.6)'}
                    ref={(ref) => {
                        this.alertRef = ref
                    }} title={'提示'}
                />

                <TipsInCustomerService navOpenSoldoutDetail={this.navOpenSoldoutDetail} handle={() => {
                    this.setState({ isShowCheckTips: false })
                }} reason={this.state.reason} isShow={this.state.isShowCheckTips} />

                <PopupTips ref={(ref) => {
                    this.noticeTip = ref
                }}></PopupTips>

                <AlertAndroid
                    close={() => {
                        this.setState({
                            isShowAlertAndroid: false
                        })
                    }}
                    AlertDetermine={this.AlertDetermine}
                    isShow={this.state.isShowAlertAndroid} />
            </React.Fragment>
        )
    }

}

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer,
    }
}
export default connect(mapStateToProps, null, null, { forwardRef: true })(NavRouter)
