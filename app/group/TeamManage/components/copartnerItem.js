import React, { Component } from 'react'
import { View, TouchableOpacity, Image } from 'react-native'
import { coparnersStyles } from '../styles/TeamMangeIndex'
import Ranking from './ranking'
import PropTypes from 'prop-types'

import api from "../../../core/api"
import util from "../../../core/util"
import Display from '../../../core/Display'
import TextView from "../../../component/TextView";



const CopartnerItem = (props) => {
    const {
        orderAmount, code, role, headimg, orderCount, name, commission, userId
    } = props.data
    const index = props.index

    return (
        <View>
            <TouchableOpacity onPress={() => props.navRouter(props.data)}>
                <View style={[
                    coparnersStyles.flexRow, coparnersStyles.flexColumnCenter,
                    coparnersStyles.copartnerItemBox,
                   ]}>
                    <View style={coparnersStyles.imageBox}>
                        <Image resizeMode={'cover'} style={coparnersStyles.imageCard} source={api.toSource(headimg)}></Image>
                    </View>
                    <View>
                        <View style={[coparnersStyles.flexRow, coparnersStyles.flexSpaceBetween]}>
                            <TextView style={[coparnersStyles.nameFont, { width: Display.w1(160) }]} numberOfLines={1}>
                                { name }
                            </TextView>
                            <View>
                                <Ranking index={index}></Ranking>
                            </View>
                        </View>
                        <View style={[coparnersStyles.flexRow, coparnersStyles.flexSpaceBetween]}>
                            <TextView style={[coparnersStyles.roleFont]}>
                                { role === 0 ? '共享合伙人' :  role === 2? '商家': '事业合伙人' }
                            </TextView>
                            <View style={[coparnersStyles.flexRow]}>
                                <TextView style={[coparnersStyles.numFont, coparnersStyles.orderTotalNum]}>
                                    订单总量 { orderCount }
                                </TextView>
                                <TextView style={[coparnersStyles.numFont]}>
                                    总销售额 ¥{ util.fen2yuan(orderAmount) }
                                </TextView>
                            </View>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    )
}
export default CopartnerItem
