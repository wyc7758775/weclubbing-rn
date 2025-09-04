/**
 * @activeName: 新增
 * @description:
 * @Author: wuyucun
 * @Date: 1/16/21
 */
import React, {PureComponent} from 'react'
import {View, StyleSheet, Image, TouchableOpacity} from 'react-native'
import PropTypes from 'prop-types'

import styles from "../../../../core/styles"
import press from "../../../../core/press"
import Display from "../../../../core/Display"
import TextView from "../../../../component/TextView"
import WrapComponent from "../../../../component/wrap-component/WrapComponent"
import AnimatedNumber from './components/AnimatedNumber'
import TestAnimation from './components/testAnimation'

import service from '../../api/index'
import {templateByType} from "../../assets/util";
import constant from '../../../../core/constant'
import util from "../../../../core/util";
import {templateIconBgColor} from "../../../../card/detail/util";

class MainStoreExtra extends PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            totalSales: 0, // 总销售额
            totalSalesVolume: 0, // 总销售单量
            serveClerk: 0, // 已经服务的客户

            isSalesFade: true,
            isSalesAppear: false,

            isCountFade: true,
            isCountAppear: false,

            currentStep: 0,

            currentStartNumberAnimate: 4
        }
    }

    static defaultProps = {
        countParent: 0, // 旗下合伙人
        merchantCode: '',
        type: 'card_control'
    }

    static props = {
        countParent: PropTypes.any,
        merchantCode: PropTypes.string,
        type: PropTypes.string
    }

    componentDidMount() {
        this.init()
    }

    componentWillUnmount() {
        this.timer && clearInterval(this.timer)
        this.setState({
            currentStartNumberAnimate: 1
        })
    }

    init = async () => {
        const data = await service.getMerchantConfig({merchantCode: this.props.merchantCode})
        if (data) {
            const dataValue = JSON.parse(data.valueShow)
            this.setState({
                totalSales: dataValue.amountSumYuan,
                totalSalesVolume: dataValue.orderCount,
                serveClerk: dataValue.customerCount,
            })
        }
    }


    itemView = ({linkUrl = '', count, constant, unit, index}) => {
        const {currentStartNumberAnimate} = this.state
        const {type} = this.props;
        const iconColor = templateIconBgColor(type)
        return (
            <TouchableOpacity
                key={index}
                activeOpacity={0.9}
                onPress={press.onPress(this.testHandle)}
                style={[styles.middle, styles.line, curStyles.itemBox]}>
                <View style={[styles.line, styles.middle, {marginLeft: Display.w1(16)}]}>
                    <View style={[curStyles.iconBoxImg, styles.centerView, {backgroundColor: iconColor.bgColor}]}>
                        <Image resizeMode={'stretch'} style={[curStyles.iconImg, {tintColor: iconColor.iconColor}]}
                               source={linkUrl}/>
                    </View>
                    <View style={[styles.center]}>
                        <View style={[styles.line, styles.middle]}>
                            {
                                currentStartNumberAnimate === 4 && (constant === '公司旗下精英' || constant === '已服务客户')
                                    ? <AnimatedNumber
                                        isStartAnimation={true}
                                        fontSize={18}
                                        textStyle={[{color: "#323232", fontWeight: '500', textAlign: 'center'}]}
                                        text={count}/>
                                    : null
                            }
                            {
                                currentStartNumberAnimate === 3 && (constant === '总销售额' || constant === '总销售单量')
                                    ? <AnimatedNumber
                                        isStartAnimation={true}
                                        fontSize={18}
                                        textStyle={[{color: "#323232", fontWeight: '500', textAlign: 'center'}]}
                                        text={count}/>
                                    : null
                            }

                            <TextView style={[styles.fontDeepMid12, {
                                marginLeft: Display.w1(4),
                                color: '#073557'
                            }]}>{unit}</TextView>
                        </View>
                        <TextView style={[curStyles.subtitle, {paddingTop: Display.w1(3)}]}>{constant}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    countTypeView = () => {
        const {currentStep, serveClerk} = this.state
        const {countParent, type} = this.props
        if (currentStep === 2) {
            return null
        }
        const urls = templateByType({type: type})

        const TYPE = [
            {
                constant: '公司旗下精英',
                count: Number(countParent),
                unit: '人',
                linkUrl: urls && urls.totalJYUrl
            }, {
                constant: '已服务客户',
                count: Number(serveClerk) || 0,
                unit: '人',
                linkUrl: urls && urls.totalSVUrl
            }
        ]
        return (
            <View style={[styles.line, styles.middle, styles.between, curStyles.typeCard]}>
                {
                    TYPE.map((item, index) => {
                        const {constant, count, unit, linkUrl} = item
                        return this.itemView({constant, count, unit, linkUrl, index})
                    })
                }
            </View>
        )
    }
    salesTypeView = () => {
        const {currentStep, totalSales, totalSalesVolume} = this.state
        const {type} = this.props;
        if (currentStep === 1) {
            return null
        }
        const urls = templateByType({type: type});
        const SALES = [
            {
                constant: '总销售额',
                count: Number(totalSales) || 0,
                unit: '元',
                linkUrl: urls && urls.totalPriceUrl
            }, {
                constant: '总销售单量',
                count: Number(totalSalesVolume) || 0,
                unit: '单',
                linkUrl: urls && urls.totalNumUrl
            }
        ]
        return (
            <View style={[styles.line, styles.middle, styles.between, curStyles.typeCard]}>
                {
                    SALES.map((item, index) => {
                        const {constant, count, unit, linkUrl} = item
                        return this.itemView({constant, count, unit, linkUrl, index})
                    })
                }
            </View>
        )
    }
    changeTiming = (data) => {
        this.setState({
            currentStartNumberAnimate: data
        })
    }

    render() {
        return (
            <View style={[styles.relative, curStyles.container]}>
                <TestAnimation changeTiming={this.changeTiming}>
                    {this.countTypeView()}
                    {this.salesTypeView()}
                </TestAnimation>
            </View>
        )
    }
}

export default WrapComponent(MainStoreExtra);
const curStyles = StyleSheet.create({
    container: {
        marginBottom: Display.w1(16),
        height: Display.w1(80),
        width: constant.WINDOW.width,
        position: 'relative',
    },
    itemBox: {
        width: Display.w1(164), height: Display.w1(80), borderRadius: 12, backgroundColor: "#ffffff",
    },
    iconBoxImg: {
        width: Display.w1(32), height: Display.w1(32), marginRight: Display.w1(12),
        borderRadius: Display.w1(12),
    },
    iconImg: {
        width: Display.w1(20),
        height: Display.w1(20),
    },
    subtitle: {
        fontSize: util.displayFontSizeLock(12),
        color: '#A0A0A0',
    },
    typeCard: {
        paddingHorizontal: Display.w1(16),
    }
})
