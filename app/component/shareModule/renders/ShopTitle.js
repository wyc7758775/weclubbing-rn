import React,{ Component} from 'react'
import PropTypes from 'prop-types'
import {
    StyleSheet,
    View,
    Platform,
    Image,
    TouchableOpacity,
} from 'react-native'
import styles from "../../../core/styles"
import * as Display from "../../../core/Display"
import TextView from "../../TextView"
import * as util from "../../../core/util";
import api from "../../../core/api";

export default class ShopTitle extends Component {
    constructor(props) {
        super(props)
    }

    props: {
        type: PropTypes.string,
        data: PropTypes.any,
        ref: PropTypes.void,
        extraData: PropTypes.object
    }

    render() {
        const {type} = this.props
        return (
            <View>
                {
                    this.shopTitleView()
                }
            </View>
        )
    }


    shopTitleView = () => {
        if (!this.props.data) return
        const {data, isMineClerk, isStaff = 0 } = this.props
        const {typeCode = null, rebateEventProducts = null, inRewardEventProduct = null, originalEventProducts = null} = data
        let bonus = 0
        let discount = 0
        let isReward = false
        let isInReward = false
        switch (typeCode) {
            case 'universalRebate':
                isReward = true
                if (rebateEventProducts) {
                    for (let i = 0; i < rebateEventProducts.length; i++) {
                        let item = rebateEventProducts[i];
                        discount = item.discountPrice ? util.fen2yuan(item.discountPrice) : 0;
                        if (item.bonus) {
                            bonus = util.fen2yuan(item.bonus);
                        }
                        break
                    }
                }
                break
            case 'inreward':
                isInReward = true
                if (inRewardEventProduct) {
                    for (let i = 0; i < inRewardEventProduct.length; i++) {
                        let item = inRewardEventProduct[i]
                        if (isMineClerk) {
                            if (item.bonus) {
                                var bb = item.bonus
                                var mb = item.managerBonus
                                if (isStaff === 0) {
                                    bonus = util.fen2yuan(bb)
                                } else if (isStaff === 1) {
                                    if (bb && mb) {
                                        bonus = util.fen2yuan(bb) + " + " + util.fen2yuan(mb)
                                    } else {
                                        bonus = util.fen2yuan(bb)
                                    }
                                }

                            }
                        }
                        break
                    }
                }
                break
            case 'original':
                if (originalEventProducts) {
                    for (let i = 0; i < originalEventProducts.length; i++) {
                        let item = originalEventProducts[i]
                        discount = item.discountPrice ? util.fen2yuan(item.discountPrice) : 0
                        break
                    }
                }
                break
        }
        discount = parseInt(discount)

        // ios为了过审，不能包含佣金字样
        let event_hiddenStr = '分享成交赚佣'
        if (Platform.OS === "ios") {
            if (api.d.event_hidden == 1) {
                event_hiddenStr = '分享成交补贴'
            } else {
                event_hiddenStr = '分享成交赚佣'
            }
        } else {
            event_hiddenStr = '分享成交赚佣'
        }
        return (
            <View style={{backgroundColor: "#fff", width: Display.w1(343), borderRadius: 12}}>
                <View style={[styles.middle, styles.center, styles.line, {width: '100%', marginTop: Display.w1(8)}]}>
                    <TextView style={{fontSize: 14, color: '#37424D'}}>分享商品</TextView>
                </View>
                <View style={[styles.line, styles.middle, styles.center]}>
                    {
                        isReward && bonus ?
                            <View style={[styles.line, styles.middle, styles.center, {margin: Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>{event_hiddenStr}</TextView>
                                <TextView style={[styles.fontRed12]}>{bonus}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View> : null

                    }

                    {
                        isInReward && bonus ?
                            <View style={[styles.line, styles.middle, styles.center, {margin: Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>分享成交提成</TextView>
                                <TextView style={[styles.fontRed12]}>{bonus}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View> : null

                    }

                    {
                        discount != 0 ?
                            <View style={[styles.line, styles.middle, styles.center, {margin: Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>分享优惠</TextView>
                                <TextView style={[styles.fontRed12]}>{discount}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View> : null

                    }
                </View>
            </View>)
    }
}
const curStyles = StyleSheet.create({
    titleBox: {
        height:30, paddingTop: Display.w1(10)
    }
})
