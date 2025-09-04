import React, { Component } from 'react';
import Display from "../../../core/Display";

import {
    DeviceEventEmitter, View, Text, Button, StyleSheet, Image, TouchableOpacity, Alert
} from 'react-native'
import util from "../../../core/util"
import api from "../../../core/api"


// 1. man headimg and ifBind
function Profile({ nickName, userHeadimg, isBind, createdTime }) {
    return (
        <View style={styles.profileBox}>
            <View style={styles.flexRowCenter}>
                <View style={styles.headImgBox}>
                    <Image
                        style={styles.headImg}
                        source={api.toSource(userHeadimg)}
                    />
                </View>
                <View style={styles.headInfoBox}>
                    <Text style={styles.nameFont} numberOfLines={1}>
                        {nickName}
                    </Text>
                    <Text style={styles.proFont}>
                        { util.timeChangeDateNoTicket(createdTime) }
                    </Text>
                </View>
            </View>
            <Tag isBind={isBind}></Tag>
        </View>
    )
}
// 2. distribution info
const num = 20000
function Distribution({ orderCount, totalPrice, brokerage }) {
    return (
        <View style={[styles.DistributionBox]}>
            <Text style={[styles.proFont]}>
                购买数量 {orderCount}
            </Text>
            <Text style={[styles.proFont]}>
                总价¥{ util.fen2yuan(totalPrice)? util.fen2yuan(totalPrice) : '0'}
            </Text>
            <Text style={[styles.proFont, styles.middle]}>
                带来的提成¥{util.fen2yuan(brokerage)}
            </Text>
        </View>
    )
}
// 3. if bind tag
function Tag({ isBind }) {
    return (
        <View style={[styles.tagBox, isBind === 1 ? styles.bingdtagBox : styles.nobindtagBox]}>
            <Text style={[styles.tagFont, isBind === 1 ? styles.bindtagFont : styles.nobindtagFont]}>
                {isBind === 0 ? '未绑定' : '已绑定'}
            </Text>
        </View>
    )
}
export default class ClinetItem extends Component {
    constructor(props) {
        super(props);
        this.state = {
            clientInfo: props.clientInfo
        }
    }
    componentWillMount() {
        // console.log(this.props.clientInfo)
    }

    navPage = () => {
        this.props.navPage(this.state.clientInfo)
    }
    render() {
        return (
            <TouchableOpacity onPress={() => this.navPage()}>
                <View style={styles.container}>
                    <Profile
                        createdTime = {this.state.clientInfo.createdTime}
                        isBind={this.state.clientInfo.isBind}
                        nickName={this.state.clientInfo.userNickname ? this.state.clientInfo.userNickname : this.state.clientInfo.nickname}
                        userHeadimg={this.state.clientInfo.userHeadimg ? this.state.clientInfo.userHeadimg : this.state.clientInfo.headimg}>
                    </Profile>
                    <Distribution
                        orderCount={this.state.clientInfo.orderCount}
                        totalPrice={this.state.clientInfo.orderAmount}
                        brokerage={this.state.clientInfo.brokerage}
                    ></Distribution>
                </View>
            </TouchableOpacity>
        )
    }
}
const styles = StyleSheet.create({
    flexRowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    container: {
        backgroundColor: 'white',
        width: Display.w1(343),
        borderRadius: Display.w1(12),
        height: Display.w1(90),
        paddingTop: Display.w1(12),
        paddingLeft: Display.w1(8),
        paddingBottom: Display.w1(7),
        paddingRight: Display.w1(8)
    },
    headImgBox: {
        marginRight: Display.w1(8),
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(4),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },
    headImg: {
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(4)
    },
    profileBox: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: Display.w1(8),
        borderBottomWidth: 1,
        borderStyle: "solid",
        borderColor: "#eeeeee"
    },
    headInfoBox: {
        justifyContent: 'center'
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(14),
        color: "#323232",
        fontFamily: "PingFang SC",
        marginBottom: Display.w1(4),
        width: Display.w1(160)
    },
    proFont: {
        fontSize: util.displayFontSizeLock(11),
        color: "#a0a0a0"
    },
    DistributionBox: {
        flexDirection: 'row',
        marginTop: Display.w1(7),
        justifyContent: 'space-around'
    },
    tagBox: {
        position: 'absolute',
        right: 16,
        borderRadius: 8,
    },
    bingdtagBox: {
        backgroundColor: "rgba(238, 248, 255, 1)"
    },
    nobindtagBox: {
        backgroundColor: "rgba(2, 2, 2, 0.1)",
    },
    bindtagFont: {
        color: 'rgb(47, 149, 251)',
    },
    nobindtagFont: {
        color: '#a0a0a0',
    },
    tagFont: {
        fontSize: util.displayFontSizeLock(12),
        height: Display.w1(16),
        width: Display.w1(50),
        textAlign: 'center',
        lineHeight: Display.w1(16)
    },

    middle: {
        width: Display.w1(110)
    }
})
