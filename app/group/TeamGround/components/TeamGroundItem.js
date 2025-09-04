import React, { Component } from 'react';
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import api from "../../../core/api"
import util from "../../../core/util"


import {
    DeviceEventEmitter, View, Text, Button, StyleSheet, Image, TouchableOpacity, Alert
} from 'react-native';

// 1. 人物头像 or 商家头像
function HeadImg(data) {
    // let imgUrl = data.imgUri.split('|')[0]
    return (
        <View style={styles.headImgBox}>
            <Image
                resizeMode='cover'
                style={styles.headImgBorder}
                source={api.toSource(data.imgUri[0])}
            />
        </View>
    )
}
// 2.1 客户管理 - 公司名和标签
function ProfileTag(data) {
    return (
        <View>
            <Text style={styles.companyFont} numberOfLines={1}>
                {data.conpanyName}
            </Text>
            <View style={styles.tagFontBox}>
                <Text style={styles.tagFont}>
                    {data.role === 1 ? '事业合伙人' : '共享合伙人'}
                </Text>
            </View>
        </View>
    )
}
// 2.2 业务管理 - username and this company
const BussinessUsername = (props) => {
    const { name, role, companyName, superior } = props
    return (
        <View>
            <View style={styles.bussinessUsernameBox}>
                <View style={[styles.noflewRow, styles.userNameBox]}>
                    <Text
                        style={styles.bussinessNameFont} numberOfLines={1}>
                        {name}
                    </Text>
                    <View style={[styles.bussinessTagFontBox, role === 0 ? styles.isShareClientFontBox : {}]}>
                        <Text style={[styles.bussinessTagFont, role === 0 ? styles.isShareClientFont : {}]}>
                            {role === 0 ? '共享合伙人' : role === 1 ? '事业合伙人' : '企业管理'}
                        </Text>
                    </View>
                </View>
                <View>
                    <Text style={styles.supCompanyFont}>
                        {companyName ? (companyName.length > 20 ? companyName.substr(0, 20) + "..." : companyName) : ""}
                    </Text>
                </View>
            </View>
            {
                role === 0 && superior ?
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={styles.parentNameFontBox}>
                            <Text style={styles.parentNameFont}>
                                我的上级
                            </Text>
                        </View>
                        <View style={{ marginLeft: Display.w1(3) }}>
                             <TextView 
                             ellipsizeMode={"tail"}
                             numberOfLines={1}
                             style={{ fontSize: 11, color: '#A0A0A0' }}>
                                {superior }
                            </TextView>
                            
                            {/* <Text style={{ fontSize: 11 }}>
                                 {superior }
                            </Text> */}
                        </View>
                    </View> : null
            }

        </View>
    )
}

class Preofile extends Component {
    constructor(props) {
        super(props);
        this.state = {
            headInfo: props.headInfo,
            status: props.status
        };
    }
    render() {
        return (
            <View style={styles.PreofileBox}>
                <View style={styles.flexRow}>
                    {/* <HeadImg imgUri={this.state.headInfo.headimg ? this.state.headInfo.headimg : this.state.headInfo.onshelfStoreFileUrl[0]}></HeadImg> */}
                    <HeadImg imgUri={this.state.headInfo.bg}></HeadImg>
                    {
                        this.state.status === '业务管理' ?
                            <BussinessUsername
                                superior={this.state.headInfo.superior}
                                role={this.state.headInfo.role}
                                name={this.state.headInfo.clerkName}
                                companyName={this.state.headInfo.companyName}></BussinessUsername> :
                            <ProfileTag conpanyName={this.state.headInfo.name} role={this.state.headInfo.role}></ProfileTag>
                    }
                </View>
                <View style={styles.suspendTag}>
                    <Text style={styles.suspendTagFont} numberOfLines={1}>
                        {this.state.headInfo.tagName ? this.state.headInfo.tagName : this.state.headInfo.onshelfStoreTagName}
                    </Text>
                </View>
            </View>
        )
    }
}
// 3. Tag的属性和名字
function InfoData(data, props) {
    return (
        <View style={[styles.tagBox]}>
            <View style={styles.tagName}>
                <Text style={styles.tagNameFont}>
                    {data.title}
                </Text>
            </View>
            <View style={styles.tagValue}>
                <Text style={[styles.tagValueFont]} numberOfLines={1}>
                    {data.hasOwnProperty('name') ? data.name : data.clientNum}
                </Text>
            </View>
        </View>
    )
}


export default class TeamGroundItem extends Component {
    constructor(props) {
        super(props);
        this.state = {
            groundData: props.groundData,
            status: props.status,
            orderCount: props.orderCount, // 销量
            bonusSum: props.bonusSum, // 收益
            employees: props.employees // 旗下雇员
        };
    }
    componentWillMount() {
    }
    render() {
        return (
            <TouchableOpacity onPress={() => this.navPage(this.state.groundData)}>
                {this.renderView()}
            </TouchableOpacity>
        )
    }
    renderView = () => {
        return (
            <View>
                <View style={styles.wrap}>
                    <Preofile headInfo={this.state.groundData} status={this.state.status}></Preofile>
                    <View style={styles.line}></View>
                    {
                        this.state.status === '客户管理' ? 
                        this.BaseInfo({
                            role: this.state.groundData.role,
                            status: this.state.status,
                            name: this.state.groundData.clerkName,
                            clientNum: this.state.groundData.shareNum
                        }) :
                        this.BaseInfo({
                            role: this.state.groundData.role,
                            status: this.state.status,
                            name: this.state.groundData.clerkName,
                            clientNum: this.state.groundData.shareNum,
                            orderCount: this.state.groundData.orderCount,
                            brokerage: this.state.groundData.brokerage,
                            subNum: this.state.groundData.subNum
                        })
                    }
                </View>
            </View>
        )
    }
    // 4. 客户管理和业务管理相关的数据
    BaseInfo = (props) => {
        const { name, clientNum, status, orderCount, brokerage, subNum, role } = props
        return (
            <View style={styles.BaseInfoBox}>
                {
                    this.state.status === '客户管理' ?
                        <View style={styles.BaseInfoBox}>
                            <InfoData props={this.props} title={'我的名片'} name={name}></InfoData>
                            {/* <TouchableOpacity style={styles.tagBox} onPress={() => {
                                this.testname() }}>
                                <View style={styles.tagName}>
                                    <Text style={styles.tagNameFont}>
                                        我的名片
                                    </Text>
                                </View>
                                <View style={styles.tagValue}>
                                    <Text style={[styles.tagValueFont]} numberOfLines={1}>
                                        { name }
                                    </Text>
                                </View>
                            </TouchableOpacity> */}
                            <InfoData title={'我的客户'} clientNum={clientNum}></InfoData>
                        </View> :
                        <View style={styles.BaseInfoBox}>
                            {
                                role !== 0 ?
                                    <InfoData title={'旗下精英'} name={subNum}></InfoData> : null
                            }
                            <InfoData title={'总销量'} name={orderCount}></InfoData>
                            <InfoData title={'总提成'} clientNum={util.fen2yuan(brokerage) }></InfoData>
                        </View>
                }

            </View>
        )
    }
    // 1. go to client detail page
    navPage = () => {
        this.props.navPage(this.props)
    }
}
const styles = StyleSheet.create({
    tagBox: {
        flex: 1, justifyContent: 'center', alignItems: 'center', overflow: 'hidden'
    },
    tagNameFont: {
        color: 'rgb(73, 162, 250)', textAlign: 'center', lineHeight: 16,
        fontSize: util.displayFontSizeLock(10)
    },
    tagValueFont: {
        fontSize: util.displayFontSizeLock(14),
        lineHeight: Display.w1(20),
        marginTop: Display.w1(2),
        color: "#37424d",
    },
    suspendTagFont: {
        textAlign: 'center', lineHeight: 24, color: 'white',
        fontSize: util.displayFontSizeLock(12),
        width: Display.w1(72),
        height: Display.w1(24),
    },
    tagFontBox: {
        backgroundColor: "#f6f6f6", width: Display.w1(72),
        borderRadius: Display.w1(10),
        marginTop: Display.w1(2)
    },
    headImgBox: {
        marginLeft: Display.w1(16), marginRight: Display.w1(8),
        width: Display.w1(40), height: Display.w1(40), borderRadius: Display.w1(4),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },
    headImgBorder: {
        width: Display.w1(40), height: Display.w1(40), borderRadius: Display.w1(4), resizeMode: "cover"
    },
    wrap: {
        width: Display.w1(343),
        height: Display.w1(134),
        borderRadius: Display.w1(12),
        overflow: 'hidden',
        backgroundColor: 'white'
    },
    PreofileBox: {
        flex: 1,
        position: 'relative',
    },
    line: {
        width: Display.w1(311),
        height: 1,
        backgroundColor: 'rgba(250, 250, 250, 0.8)',
        // borderStyle: "solid",
        // borderWidth: Display.w1(0.5),
        // borderColor: "#eeeeee",
        marginLeft: Display.w1(16)
    },
    BaseInfoBox: {
        flex: 1,
        flexDirection: 'row',
    },
    flexRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center'
    },
    noflewRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    companyFont: {
        width: Display.w1(168),
        height: Display.w1(20),
        fontSize: util.displayFontSizeLock(14),
        color: "#000000",
    },
    supCompanyFont: {
        height: Display.w1(16),
        fontSize: util.displayFontSizeLock(11),
        lineHeight: Display.w1(16),
        color: "#a0a0a0"
    },
    tagFont: {
        color: 'rgb(156, 156, 156)',
        fontSize: util.displayFontSizeLock(12),
        width: Display.w1(72),
        textAlign: 'center',
        paddingTop: Display.w1(2),
        paddingBottom: Display.w1(2)
    },
    suspendTag: {
        position: 'absolute',
        right: 0,
        top: 0,
        width: Display.w1(72),
        height: Display.w1(24),
        borderTopLeftRadius: 0,
        borderTopRightRadius: Display.w1(12),
        borderBottomLeftRadius: Display.w1(8),
        borderBottomRightRadius: 0,
        backgroundColor: 'rgb(86, 205, 250)'
    },
    tagName: {
        width: Display.w1(64),
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        backgroundColor: "rgba(73, 162, 250, 0.1)",
        marginBottom: Display.w1(2)
    },
    tagValue: {
        height: Display.w1(25),
        marginTop: Display.w1(5),
    },
    bussinessTagFontBox: {
        width: Display.w1(60),
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        borderStyle: "solid",
        borderWidth: Display.w1(1),
        borderColor: "#ffb74d",
        marginLeft: Display.w1(8),
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center'
    },
    isShareClientFontBox: {
        borderColor: "#808080"
    },
    isShareClientFont: {
        color: '#808080'
    },
    bussinessTagFont: {
        fontSize: util.displayFontSizeLock(10),
        color: "#ffb74d",
    },
    bussinessUsernameBox: { flexDirection: 'column', alignContent: 'flex-start', height: Display.w1(40) },
    bussinessNameFont:
        { 
            fontSize: util.displayFontSizeLock(14), height: Display.w1(20), lineHeight: Display.w1(20), color: "#37424d",
            width: Display.w1(90)
        },
    parentNameFont: {
        fontSize:util.displayFontSizeLock(10),
        color: global_mainColor.mainColor,
        paddingRight: Display.w1(4),
        lineHeight: Display.w1(10)
    },
    parentNameFontBox: {
        borderRightWidth: Display.w1(1),
        borderStyle: "solid",
        borderColor: "rgba(200, 200, 200, 0.5)",
        height: Display.w1(10),
        width: Display.w1(44)
    }
})
