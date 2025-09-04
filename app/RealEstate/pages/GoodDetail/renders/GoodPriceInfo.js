import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image, Platform
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../../../component/TextView"
import { BorderRadius, comStyle, defaultFontColor, subFontColor } from "../../../styles/comStyle"
import Display from "../../../../core/Display"
import MerchantProductTimer from "../../../../MerchantProductTimer"
import CIsReaded from "../../../component/CIsReaded"
import util from "../../../../core/util"
import press from "../../../../core/press"
import api from "../../../../core/api"
import goldStyles from "../../../../core/styles";




export default class GoodPriceInfo extends Component {
    constructor(props) {
        super(props)
        this.state = {
            event_hiddenStr: '分享成交赚佣：¥',
            reward: 0,
            strInrewardBonus: 0,
            strInrewardManagerBonus: 0,
            origolBonus: 0,
            origolManagerBonus: 0
        }
    }
    static defaultProps = {
        name: '名称',

    }

    props: {
        name: PropTypes.string,
        onRouter: () => void,
        data: PropTypes.object,
        handleShare: () => void
    }

    filterInfo = () => {
        const { isMineClerk, isMerchant, data, parentUserId, isStaff } = this.props
        // 1. 佣金字样
        let event_hiddenStr = '分享成交赚佣：¥ '
        if (Platform.OS === "ios") {
            if (api.d.event_hidden == 1) {
                event_hiddenStr = '分享成交补贴：¥ '
            } else {
                event_hiddenStr = '分享成交赚佣：¥ '
            }
        }

        // 2. 根据活动/商品类别来取提得数据源
        let discountPrice = 0
        let bonus = 0
        let managerBonus = 0
        if (data.typeCode === 'universalRebate' && data.rebateEventProducts) {
            bonus = data.rebateEventProducts[0].bonus
            discountPrice = data.rebateEventProducts[0].discountPrice
        } else if (data.typeCode === 'inreward' && data.inRewardEventProduct) {
            bonus = data.inRewardEventProduct[0].bonus
            discountPrice = data.inRewardEventProduct[0].discountPrice
            managerBonus = data.inRewardEventProduct[0].managerBonus
        }
        // 3. 合伙人提成判断 - 三种情况：全民/单纯名片/有上级的名片
        let strInrewardBonus = 0
        let strInrewardManagerBonus = 0
        let origolBonus = bonus ? util.fen2yuan(bonus, true) : 0;
        let origolManagerBonus = managerBonus ? util.fen2yuan(managerBonus, true) : 0
        let reward = util.fen2yuan(bonus, true)
        if (isMineClerk) {
            strInrewardBonus = util.fen2yuan(bonus, true)
            strInrewardManagerBonus = util.fen2yuan(managerBonus, true)
            // 判断是否是事业合伙人，是否有上级
            if (!parentUserId && isStaff === 1) {
                if (bonus && managerBonus) {
                    strInrewardBonus = util.fen2yuan(bonus) + " + " + util.fen2yuan(managerBonus)
                }
            }
        } else if (isMerchant) {
            strInrewardBonus = util.fen2yuan(bonus, true)
            strInrewardManagerBonus = util.fen2yuan(managerBonus, true)
        }
        this.setState({
            discountPrice: discountPrice,
            strInrewardManagerBonus: strInrewardManagerBonus,
            origolBonus: origolBonus,
            origolManagerBonus: origolManagerBonus,
            reward: reward,
            event_hiddenStr: event_hiddenStr,
            strInrewardBonus: strInrewardBonus
        })
    }
    componentWillMount() {
        this.filterInfo()
    }
    render() {
        const { isMineClerk, data } = this.props
        // this.filterInfo()
        return (
            <View style={[styles.card]}>
                {/* 价格 */}
                {this.priceInfoView()}
                {/* 合伙人提成 */}
                {
                    isMineClerk ?
                        this.isMineClerkBonusView()
                        :
                        this.noMineClerkBonusView()
                }
                {/* 商品名称 */}
                {this.nameInfoView()}
                {/* 其他数据 */}
                {this.externInfoView()}
                {/*未认证图标*/}
                {
                    data && data.merchant && data.merchant.certified == 0 ?
                        <View style={{position:'absolute', right:Display.w1(120), top:Display.w1(6)}}>
                            <Image style={{width:Display.w1(56), height:Display.w1(56)}} source={require('../../../../img/merchant/merchantNotPass.png')}/>
                        </View>
                        :null
                }
            </View>
        )
    }

    priceInfoView = () => {
        const { isMineClerk, data } = this.props
        return (
            <View style={[comStyle.flexRow, comStyle.spaceBetween]}>
                {this.onshelfView()}
                {data.typeCode === 'universalRebate' ? this.BonusView() : null}
            </View>
        )
    }
    onshelfView = () => {
        const { product, onshelf } = this.props.data
        let price = onshelf && onshelf.onshelfSkus.length > 0 ? util.fen2yuan(onshelf.onshelfSkus[0].price, true) : 999999
        return (
            <View style={[comStyle.flexRow]}>
                <View style={[comStyle.flexRow]}>
                    <TextView style={[styles.priceFont, { marginTop: Display.w1(3), fontSize: 12 }]}>¥</TextView>
                    <TextView style={[styles.priceFont]}>{price}</TextView>
                </View>
                <View style={[comStyle.flexRow]}>
                    <View style={[styles.DingBox]}>
                        <TextView style={styles.DingFont}>定</TextView>
                    </View>
                    <TextView style={styles.DingNameFont}>定金商品</TextView>
                </View>
            </View>
        )
    }
    BonusView = () => {
        const { handleShare } = this.props
        const { event_hiddenStr, reward } = this.state
        return (
            <TouchableOpacity style={[comStyle.flexRow, styles.earnCard]} onPress={press.onLogin(handleShare)}>
                <View style={[styles.earnBox]}>
                    <TextView style={styles.subFont}>{ event_hiddenStr + reward }</TextView>
                </View>
            </TouchableOpacity>
        )
    }
    isMineClerkBonusView = () => {
        const { typeCode } = this.props.data
        const { isStaff } = this.props
        const { strInrewardBonus, strInrewardManagerBonus, origolBonus, origolManagerBonus } = this.state
        return (
            <View>
                {
                    typeCode == 'inreward' && isStaff == 0 ?
                        <View style={[goldStyles.line, goldStyles.middle]}>
                            <TextView style={{ color: "#FF6F00", fontSize: 12 }}>{'共享合伙人提成：¥ ' + strInrewardBonus}</TextView>
                        </View>
                        : null
                }

                {
                    typeCode === 'inreward' && (isStaff === 1) ?
                        <View style={[goldStyles.line, goldStyles.middle]}>
                            <TextView style={{ color: "#FF6F00", fontSize: 12 }}>{'事业合伙人提成：¥ ' + origolManagerBonus}</TextView>
                            <TextView style={{ color: 'rgba(240, 240, 240, 0.8)', marginLeft: Display.w1(15) }}>|</TextView>
                            <TextView style={{ color: "#FF6F00", fontSize: 12, marginLeft: Display.w1(15) }}>{'共享合伙人提成：¥ ' + origolBonus}</TextView>
                        </View>
                        : null
                }

                {
                    typeCode === 'inreward' && (isStaff === 1) ?
                        <View style={[goldStyles.line, goldStyles.middle]}>
                            <TextView style={{ color: "#FF6F00", fontSize: 12 }}>{'我的销售提成：¥ ' + strInrewardBonus}</TextView>
                        </View>
                        : null
                }
                {
                    typeCode === 'inreward' && (isStaff === 1) ?
                        <TextView style={{ color: "#FF6F00", fontSize: 12 }}>{'下级销售我可获：¥ ' + strInrewardManagerBonus}返佣</TextView> : null
                }
                {
                    typeCode === 'inreward' && isStaff === 2 ?
                        <View style={[goldStyles.line, goldStyles.middle]}>
                            <TextView style={{ color: "#FF6F00", fontSize: 12 }}>{'共享合伙人提成：¥ ' + strInrewardBonus}</TextView>
                            <TextView style={{ color: "#FF6F00", fontSize: 12, marginLeft: Display.w1(15) }}>{'事业合伙人提成：¥' + strInrewardManagerBonus}</TextView>
                        </View> : null
                }
            </View>
        )
    }
    noMineClerkBonusView = () => {
        const { typeCode } = this.props.data
        const { isStaff, isMerchant } = this.props
        return (
            <View>
                {
                    isMerchant && typeCode === 'inreward' && isStaff == 2 ?
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{ color: "#FF6F00", fontSize: 12 }}>{'共享合伙人提成：¥ ' + strInrewardBonus}</TextView>
                            <TextView style={{ color: "#FF6F00", fontSize: 12, marginLeft: Display.w1(15) }}>{'事业合伙人提成：¥' + strInrewardManagerBonus}</TextView>
                        </View>
                        : null
                }
            </View>
        )
    }
    nameInfoView = () => {
        const { title } = this.props.data
        return (
            <View style={styles.nameInfoBox}>
                <TextView style={styles.titleFont}>{title ? title : '商品名称'}</TextView>
            </View>
        )
    }
    externInfoView = () => {
        return (
            <View style={styles.BottomBox}>
                <View style={[comStyle.flexRow]}>
                    <TextView style={styles.externName}>不可退款</TextView>
                    <TextView style={styles.externFont}>此商品是定金商品，购买后不支持退款</TextView>
                </View>
            </View>
        )
    }
    // data active
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'white',
        paddingHorizontal: Display.w1(16),
        paddingTop: Display.w1(16),
        borderBottomLeftRadius: BorderRadius,
        borderBottomRightRadius: BorderRadius
    },
    earnCard: {
        marginTop: Display.w1(5)
    },
    earnBox: {
        marginRight: Display.w1(10)
    },
    priceFont: {
        fontSize: 18,
        color: '#FF6F00',
        fontWeight: '600'
    },
    subBox: {
        backgroundColor: 'rgb(254, 248, 243)',
        paddingHorizontal: Display.w1(3),
        paddingVertical: Display.w1(2),
        borderRadius: Display.w1(20)
    },
    subFont: {
        fontSize: 10,
        color: '#FF6F00'
    },
    endTimeFont: {
        fontSize: 12, color: '#37424D',
        marginBottom: Display.w1(3)
    },
    nameInfoBox: {
        marginTop: Display.w1(9),
        borderBottomWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: '#EEEEEE',
        paddingBottom: Display.w1(11),
        paddingTop: Display.w1(16),
    },
    titleFont: {
        fontSize: 16,
        color: defaultFontColor,
        marginBottom: Display.w1(8),
        fontWeight: '600'
    },
    timeBox: {
        marginBottom: Display.w1(12),
        marginTop: Display.w1(25)
    },
    externName: {
        marginRight: Display.w1(12),
        width: Display.w1(50),
        fontSize: 10,
        color: subFontColor
    },
    externImgBox: {
        width: Display.w1(30),
        height: Display.w1(10)
    },
    externFont: {
        fontSize: 11,
        color: '#37424D'
    },
    DingBox: {
        width: Display.w1(16),
        height: Display.w1(16),
        borderRadius: Display.w1(16),
        backgroundColor: '#FEC673',
        marginRight: Display.w1(2),
        marginLeft: Display.w1(8)
    },
    DingFont: {
        fontSize: 10,
        color: 'white',
        lineHeight: Display.w1(16),
        textAlign: 'center'
    },
    DingNameFont: {
        color: '#FEC673',
        fontSize: 10
    },
    BottomBox: {
        marginTop: Display.w1(13),
        marginBottom: Display.w1(13)
    }
})
