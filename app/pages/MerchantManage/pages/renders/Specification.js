import React from 'react'
import {
    View, TouchableOpacity, StyleSheet, DeviceEventEmitter
} from 'react-native'
import NavView from "../../../../core/NavView"
import styles from "../../../../core/styles"
import pageStyles from '../../styles'
import press from "../../../../core/press"
import TextView from "../../../../component/TextView"
import Display from "../../../../core/Display"
import ArrowRight from "../../../../component/ArrowRight"
import TextInput from "../../../../component/textinput"
import { CopartnerSpeInputArr } from "../../components/ComponentByGoodManage"
import SpecInputFrame from "../../../../group/SpecInputFrame"
import util from "../../../../core/util"
import { getEarnings, checkDiscountPrice } from '../../assets/util'
// import {checkDiscountPrice} from "../../../group/GoodsManage/selfSell/core";
//import AnalyticsUtil from "../../../../AnalyticsUtil"
import ArrowUp from "../../../../component/ArrowUp"
import ArrowDown from "../../../../component/ArrowDown"
import PropTypes from 'prop-types'

// 获取的值不通过props传回，当发布新建或者保存草稿箱的是，再通过refs来获取输入的值
export default class Specification extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            price: '',
            stock: '',
            referencePrice: '',
            manager_bonus: '', // 事业合伙人
            inreward_bonus: '', // 共享合伙人
            universalRebate_bonus: '', // 佣金金额
            earningsFen: '',
            customSkuArr: [], // 自定义sku
            showAllSpec: false,
            logisticstempleData: null, // 运费模版基础信息
            weight: ''
        }
    }

    static defaultProps = {
        eventType: 'original',
        discountPrice: '',
        switchDiscounts: 0
    }

    props: {
        eventType: PropTypes.string, // 选择的玩法类型
        discountPrice: PropTypes.string,
        switchDiscounts: PropTypes.number
    }
    componentDidMount () {
        this.listenLogisticsTemplate = DeviceEventEmitter.addListener('listenLogisticsTemplate', this.getLogisticstempleData) // 在运费模版组件中
    }
    componentWillUnmount () {
        this.listenLogisticsTemplate && this.listenLogisticsTemplate.remove()
    }
    /**
     * 超过两个sku就 添加展开收起的功能
     */
    customSpecificationItemView = () => {
        const { showAllSpec, customSkuArr } = this.state
        let [a, b, ...afterArray] = customSkuArr
        let preArray = [a, b]
        return (
            <View style={{ marginBottom: Display.w1(15) }}>
                {
                    preArray.map((item, index) => {
                        return (
                            <View key={index}>
                                {this.customItemView(item, index)}
                            </View>
                        )
                    })
                }
                {
                    showAllSpec && afterArray.map((item, index) => {
                        return (this.customItemView(item, index))
                    })
                }
                <View style={[styles.centerView, curStyles.sepcBox]}>
                    <TouchableOpacity
                        style={[styles.line, styles.middle]}
                        onPress={press.onPress(() => {
                            this.setState({ showAllSpec: !showAllSpec });
                        })}>
                        <TextView style={curStyles.SpecFont}>{showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
                        {
                            showAllSpec ?
                                <ArrowUp
                                    stroke={'#a0a0a0'} width={Display.w1(8)}
                                    height={Display.w1(6)} />
                                :
                                <ArrowDown
                                    stroke={'#a0a0a0'} width={Display.w1(8)}
                                    height={Display.w1(6)} />
                        }
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
    customItemView = (data, index) => {
        const { eventType } = this.props
        const { productSpecs, price, universalRebate_bonus, managerBonus, referencePrice, stock, bonus } = data
        let priceTypeText = this.activityType === 'inreward' ? "零售价" : "零售价"

        let name = ''
        if (productSpecs && productSpecs.length > 0) {
            for (let j = 0; j < productSpecs.length; j++) {
                name += productSpecs[j].value
                if (j != productSpecs.length - 1) {
                    name += '-'
                }
            }
        }
        return (
            <View style={{ paddingLeft: Display.w1(15), marginTop: index > 0 ? Display.w1(10) : 0 }} key={index}>
                <TextView style={curStyles.spceNameFont}>{name}</TextView>
                <View style={[styles.line, styles.middle, curStyles.spceBox]}>
                    <TextView style={curStyles.spceValueBox}>{priceTypeText + '：¥' + price}</TextView>
                    <TextView style={curStyles.spceValueBox}>参考价：¥ {referencePrice ? referencePrice : 0}</TextView>
                    <TextView style={curStyles.spceValueBox}>{'库存：' + stock}</TextView>
                    {
                        (eventType === 'universalRebate') && universalRebate_bonus ?
                            <TextView style={curStyles.spceValueBox}>{'全民赚佣金额：' + universalRebate_bonus}</TextView> : null
                    }
                    {
                        (eventType === 'inreward') && managerBonus ?
                            <TextView style={curStyles.spceValueBox}>{'事业合伙人：' + managerBonus}</TextView> : null
                    }
                    {
                        (eventType === 'inreward') && bonus ?
                            <TextView style={curStyles.spceValueBox}>{'共享合伙人：' + bonus}</TextView> : null
                    }
                    {/*{*/}
                    {/*    (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2 ?*/}
                    {/*        <TextView style={curStyles.spceValueBox}>{this.weightString + '：1'}</TextView>*/}
                    {/*        : null*/}
                    {/*}*/}
                    {/*{*/}
                    {/*    (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && data.weight && this.weightString.length > 0 ?*/}
                    {/*        <TextView style={curStyles.spceValueBox}>{this.weightString + '：' + data.weight}</TextView>*/}
                    {/*        : null*/}
                    {/*}*/}
                </View>
            </View>
        )
    }
    inrewardView = () => {
        const { eventType } = this.props
        if (eventType === 'inreward') {
            return (
                <View
                    style={{
                        width: '100%',
                        marginTop: Display.w1(12),
                        marginBottom: Display.w1(15),
                        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
                    }}>
                    <CopartnerSpeInputArr
                        name={'共享合伙人'}
                        placeholderval={'佣金金额'}
                        value={this.state.inreward_bonus}
                        width={160}
                        pressOnChangeText={(content) => {
                            this.setState({ inreward_bonus: content })
                        }}
                        index={0}
                    />
                    <CopartnerSpeInputArr
                        name={'事业合伙人'}
                        index={1}
                        width={160}
                        placeholderval={'佣金金额'}
                        value={this.state.manager_bonus}
                        pressOnChangeText={(content) => {
                            this.setState({ manager_bonus: content })
                        }}
                    />
                </View>
            )
        }
    }
    universalRebateVIew = () => {
        const { eventType } = this.props
        if (eventType === 'universalRebate') {
            return (
                <View style={[pageStyles.universalRebateBox]}>
                    <View>
                        <TextView>全民赚佣</TextView>
                        <TextView style={pageStyles.universalRebateSubFont}>他人购买后分享人获得佣金</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, { marginLeft: Display.w1(50) }]}>
                        <TextView style={{ marginRight: Display.w1(8) }}>¥</TextView>
                        <TextInput
                            onChangeText={(content) => {
                                this.setState({ universalRebate_bonus: content })
                            }}
                            keyboardType="numeric"
                            placeholder={'佣金金额'} underlineColor='#32323200'
                            placeholderTextColor={"#a0a0a0"}
                            value={this.state.universalRebate_bonus}
                            style={{
                                width: Display.w1(120),
                                height: Display.w1(40),
                                fontSize: 14,
                                color: '#323232',
                                textAlign: 'right'
                            }}
                        />
                    </View>
                </View>
            )
        }
    }
    /*
    * 原价的时候不需要这玩意儿
    *  */
    earningsView = () => {
        const { eventType, discountPrice } = this.props
        const { price, universalRebate_bonus, manager_bonus, inreward_bonus } = this.state
        let earningsFen = getEarnings({
            price: price,
            universalRebate_bonus: universalRebate_bonus,
            manager_bonus: manager_bonus, inreward_bonus: inreward_bonus,
            discountPrice: discountPrice,
            activityType: eventType
        })
        return (
            <View style={pageStyles.blankLine}>
                <View style={[pageStyles.incomeBox, { display: eventType !== 'original' ? 'flex' : 'none' }]}>
                    <TextView
                        style={pageStyles.incomeFont}>
                        {eventType === 'universalRebate' ? '全民赚佣' : '名片商城'} 收益 {util.fen2yuan(earningsFen)}
                    </TextView>
                </View>
            </View>
        )
    }
    defaultView = () => {
        const { logisticstempleData, weight } = this.state
        return (
            <React.Fragment>
                <View style={pageStyles.skuInpBox}>
                    <SpecInputFrame
                        data={this.state.price} placeholder={'售卖价格'} typeText={'零售价'}
                        width={Display.w1(160)}
                        onChangeTextOnPress={(content) => {
                            this.setState({ price: content })
                        }} />
                    {this.earningsView()}
                </View>
                <View style={pageStyles.skuInpBox}>
                    <SpecInputFrame
                        data={this.state.stock} placeholder={"输入库存数"} typeText={"库存"}
                        width={Display.w1(160)}
                        onChangeTextOnPress={(content) => {
                            this.setState({ stock: content })
                        }} />
                    <View style={pageStyles.blankLine} />
                </View>
                <View style={pageStyles.skuInpBox}>
                    <SpecInputFrame
                        data={this.state.referencePrice} placeholder={'（选填）'} typeText={'参考价'}
                        width={Display.w1(160)}
                        onChangeTextOnPress={(content) => {
                            this.setState({ referencePrice: content })
                        }} />
                </View>
                {
                    // 物流 计费方式
                    logisticstempleData && logisticstempleData.chargeType === 1 ?
                        <View style={pageStyles.skuInpBox}>
                            <SpecInputFrame
                                ref={(ref) => {
                                    this.weightSpecRef = ref}
                                }
                                data={weight} 
                                placeholder={'份/kg'}
                                typeText={'重量'}
                                width={Display.w1(160)}
                                onChangeTextOnPress={(content) => {
                                    this.setState({weight: content})
                                }
                            }/>
                        </View>: null
                }
            </React.Fragment>
        )
    }
    renderContainerView = () => {
        return (
            <View style={[styles.line, pageStyles.skuCard]}>
                {this.universalRebateVIew()}
                {this.defaultView()}
                {this.inrewardView()}
            </View>
        )
    }
    titleView = () => {
        return (
            <TouchableOpacity style={[styles.middle, styles.line, pageStyles.tagBox]}
                onPress={press.onPress(this.navSelectSku)}>
                <TextView style={curStyles.titleFont}>规格及库存</TextView>
                <View style={styles.flex} />
                <TextView style={curStyles.valueFont}>更多规格和库存</TextView>
                <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'} />
            </TouchableOpacity>
        )
    }

    render() {
        const { customSkuArr } = this.state
        return (
            <View>
                {this.titleView()}
                {customSkuArr.length === 0 ? this.renderContainerView() : this.customSpecificationItemView()}
            </View>
        )
    }
    // data active 
    getLogisticstempleData = (e) => {
        if (e) {
            this.setState({
                logisticstempleData: e
            }, () => {
                if (this.weightSpecRef) {
                    this.weightSpecRef.setFocus()
                }
            })
        }
    }
    // routers
    navSelectSku = () => {
        const { eventType, switchDiscounts, discountPrice } = this.props
        if (!checkDiscountPrice({
            switchDiscounts: switchDiscounts,
            discountPrice: discountPrice
        })) {
            return
        }
        let data = {
            onPressSave: this.saveSpecification,
            skuArrData: this.specificationData,
            speType: 'onSelf-' + eventType,
            productTypeCode: 'logistics',
            logisticstempleData: null
        }
        if (switchDiscounts) {
            data.discountPrice = discountPrice
        }

        // 操作埋点
        if (eventType === 'original') {
            //AnalyticsUtil.eventCount('example_setsku_or')
        } else if (eventType === 'universalRebate') {
            //AnalyticsUtil.eventCount('example_setsku_re')
        } else if (eventType === 'inreward') {
            //AnalyticsUtil.eventCount('example_setsku_in')
        }
        this.openView('ProductNewSpecification', data)
    }

    saveSpecification = (data) => {
        if (!data) {
            return
        }
        this.specificationData = data
        var skuArrTemp = []
        for (var i = 0; i < data.skuArr.length; i++) {
            skuArrTemp.push(data.skuArr[i])
        }
        this.setState({ customSkuArr: skuArrTemp })
    }
}
const curStyles = StyleSheet.create({
    titleFont: {
        fontSize: 16, color: '#323232'
    },
    valueFont: {
        fontSize: 12, color: '#ff130b', marginRight: Display.w1(10)
    },
    SpecFont: {
        fontSize: 12,
        color: '#a0a0a0',
        marginRight: Display.w1(10)
    },
    sepcBox: {
        width: '100%', marginTop: Display.w1(15)
    },
    spceNameFont: {
        fontSize: 12, color: '#a0a0a0'
    },
    spceBox: { marginTop: Display.w1(5), flexWrap: 'wrap' },
    spceValueBox: {
        fontSize: 12,
        color: '#a0a0a0',
        marginRight: Display.w1(30)
    }
})
