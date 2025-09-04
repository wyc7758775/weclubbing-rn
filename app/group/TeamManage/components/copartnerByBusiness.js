import React, { Component } from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native'
import Display from '../../../core/Display'
import api from "../../../core/api"
import util from "../../../core/util"

// 1.components
import Ranking from './ranking'
import TextView from "../../../component/TextView";

const CopartnerItemByMores = (props) => {
    const {
        orderAmount, code, role, headimg, orderCount, name, commission, userId, subNum,
    } = props.data
    const index = props.index
    const propRouter = () => {
        return props.navRouter(props.data)
    }
    const activeOpacity = props.activeOpacity ? props.activeOpacity : 0.7

    return (
        <TouchableOpacity onPress={() => propRouter()} activeOpacity={activeOpacity}>
                <View style={[{flex: 1}, styles.container]}>
                    <View style={[styles.flexRow, styles.prefileBox]}>
                        <View style={[styles.flexRow, { flex: 1 }]}>
                            <Image resizeMode={'cover'}  style={styles.headerImg} source={api.toSource(headimg)}></Image>
                            <View>
                                    <TextView style={styles.nameFont}>{ name }</TextView>
                                    <TextView style={styles.roleFont}>
                                       { role === 0 ? '共享合伙人' :role === 2? '商家' : '事业合伙人' }
                                    </TextView>
                            </View>
                        </View>
                        <View style={styles.rankingBox}>
                            <Ranking index={index}></Ranking>
                        </View>
                    </View>
                    <View style={[styles.flexRow]}>
                        { role === 1 ?
                            <TextView style={styles.littleFont}>
                                    旗下精英 { subNum }
                            </TextView> : null
                        }
                        <TextView style={[styles.littleFont]}>
                                订单总量 { orderCount }
                        </TextView>
                        <TextView style={[styles.littleFont]}>
                                总销售额 ¥ { util.fen2yuan(orderAmount)}
                        </TextView>
                        {/* <Text style={styles.littleFont}>
                                提成 ¥ {util.fen2yuan(commission) }
                        </Text> */}
                    </View>
                </View>
           </TouchableOpacity>
    )

}

export default CopartnerItemByMores

const styles = StyleSheet.create({
    prefileBox: {
        paddingBottom: Display.w1(8),
        borderBottomWidth: Display.w1(1),
        borderBottomColor: '#EEEEEE',
        borderStyle: 'solid',
        marginBottom: Display.w1(7)
    },
    container: {
        paddingTop: Display.w1(12),
        paddingLeft: Display.w1(8),
        paddingRight: Display.w1(8),
        paddingBottom: Display.w1(8)
    },
    flexRow: {
        flexDirection: 'row'
    },
    headerImg: {
        width: Display.w1(40),
        height: Display.w1(40),
        marginRight: Display.w1(8)
    },
    littleFont: {
        color: '#808080',
        fontSize: util.displayFontSizeLock(11),
        marginRight: Display.w1(30)
    },
    nameFont: {
        color: '#323232',
        fontSize: util.displayFontSizeLock(14),
        marginBottom: Display.w1(4),
        paddingTop: Display.w1(3),
        paddingBottom: Display.w1(3)
    },
    roleFont: {
        color: '#2E6DFF',
        fontSize: util.displayFontSizeLock(10)
    },
    rankingBox: {

    }
})
