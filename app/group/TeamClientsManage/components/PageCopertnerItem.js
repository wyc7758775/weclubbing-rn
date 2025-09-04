import React, { Component } from 'react'
import { View, Text, StyleSheet, RefreshControl, FlatList, TouchableOpacity, Image } from 'react-native'

import Display from '../../../core/Display'
import PropTypes from 'prop-types'
import api from "../../../core/api"
import util from "../../../core/util"



export default class PageCopertnerItem extends Component {
    constructor(props) {
        super(props)
        
        this.state = {
            copertnerInfo: props.data,
            operaticHandle: props.handleBind,
            index: props.index
        }
    }


    render () {
        const {
            nickname, isBind, headimg, orderAmount, orderCount, code, role
        } = this.props.data
        const index = this.state.index
        return (
            <View style={[styles.container, styles.flexRow]}>
                <View  style={[styles.flexRow]}>
                    <Image
                        style={styles.headImg}
                        resizeMode={'cover'}
                        source={api.toSource(headimg)}></Image>
                    <View style={[styles.profileBox]}>
                        <View style={[styles.flexRow, styles.nameBox]}>
                            <Text style={styles.nameFont} numberOfLines={1}>
                                { nickname }
                            </Text>
                            <Text style={styles.roleFont}>
                                { role === 0 ? '共享合伙人' : '事业合伙人' }
                            </Text>
                        </View>
                        <View style={[styles.flexRow]}> 
                            <Text style={[styles.subFont]}>
                                订单总量 {   util.fen2yuan(orderCount) }
                            </Text>
                            <Text style={[styles.subFont]}>
                                销售总价 ¥{  util.fen2yuan(orderAmount) }
                            </Text>
                        </View>
                    </View>
                </View>
                
                <TouchableOpacity onPress={() => this.props.handleBind({isBind, code, index})}>
                    <View style={[styles.btnBox, styles.bindDefault, isBind === 1 ? styles.bingFontBox : styles.unBingFontBOx]}>
                        <Text style={[ styles.bindDefault, isBind === 1 ? styles.bingFont : styles.unBingFont]}>
                            { isBind === 1 ? '解除绑定' : '绑定' }
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
}
const mainColor = global_mainColor.mainColor
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        borderBottomWidth: Display.w1(1),
        borderBottomColor: 'rgba(244,244,244,1)',
        borderStyle: 'solid',
        paddingBottom: Display.w1(16),
        width: Display.w1(295),
        paddingTop: Display.w1(16)
    },
    flexRow: {
        flexDirection: 'row',
        alignContent: 'center'
    },
    box: {
        paddingTop: Display.w1(8)
    },
    moreBox: {
        textAlign: 'center', margin: Display.w1(16)
    },
    headImg: {
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(5),
    },
    subFont: {
        fontSize: 11,
        color: '#A0A0A0',
        marginRight: Display.w1(8)
    },
    nameBox: {
        marginBottom: Display.w1(8),
        marginTop: Display.w1(6)
    },
    profileBox: {
        marginLeft: Display.w1(4),
        marginRight: Display.w1(4)
    },
    btnBox: {
        width: Display.w1(68),
        height: Display.w1(26),
        borderRadius: Display.w1(13),
        borderWidth: Display.w1(1),
        borderStyle: 'solid'
    },
    bindDefault: {
        lineHeight: Display.w1(26),
        textAlign: 'center'
    },
    nameFont: {
        fontSize: 14,
        width: Display.w1(90)
    },
    roleFont: {
        fontSize: 11,
        color: mainColor,
        // marginLeft: Display.w1(10),
        marginTop: Display.w1(4)
    },
    bingFont: {
        color: '#A0A0A0'
    },
    unBingFont: {
        color: mainColor
    },
    bingFontBox: {
        borderColor: '#EEEEEE'
    },
    unBingFontBOx: {
        borderColor: mainColor
    }
})