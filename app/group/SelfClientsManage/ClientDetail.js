import React, { Component } from 'react';
import {
    View, Text,
    FlatList, StyleSheet,
    Image,
    TouchableOpacity
} from 'react-native'
import Display from "../../core/Display"

import DatePicker from '../../component/DatePicker'
import TitleBar from '../../component/TitleBar'
import NavView from "../../core/NavView"
import NomalEmpty from "../../empty/NomalEmpty"
import MultiView from "../../component/multiview"

import util from "../../core/util"
import api from "../../core/api"

import PageClientFlatList from '../components/PageClientFlatList'

// apis
import { getClientBuyBuStore, getRelatedCustomerProduct } from "../../core/api/ground"
import TeamTimeSelect from "../TeamTimeSelect"
import { taskHideTask } from '../../core/api';

// 1. client profile
ProfileInfo = ({ headImg, name, createTime }) => {
    return (
        <View style={[styles.box, styles.profileInfoBox]}>
            <View style={styles.headImageBox}>
                <Image
                    style={styles.headImage}
                    source={api.toSource(headImg)}
                />
            </View>
            <View>
                <Text style={styles.nameFont}>
                    {name}
                </Text>
            </View>
            <View>
                <Text style={styles.timeFont}>
                    {createTime}
                </Text>
            </View>
        </View>
    )
}

export default class ClientDetail extends NavView {
    constructor(props) {
        super(props)
        const {
            code, storeCode, userCode
        } = props.navigation.state.params
        this.state = {
            clientInfo: this.props.navigation.state.params,
            relateGoods: [],
            beginTime: '',
            endTime: '',
            isRefreshing: false,
            isSuccessAllData: false,
            pageIndex: 1,
            pageLimit: 10,
            userCode: userCode,
            storeCode: storeCode,
            customerCode: code,
            beginDate: null,
            endDate: null,
            loadingStatus: 'loading',
            isShowEmpty: false,
            isHandleRefresh: false
        }
    }
    componentWillMount() {
        this.apiGetRelatedCustomerProduct()
        // this.apiGetClientList()
    }
    render() {
        return (
            <View style={{ flex: 1 }}>
                <View>
                    <TitleBar leftView={this.getBackView()} titleView={'客户详情'} />
                </View>
                {
                    this.renderView()
                }
            </View>
        )
    }
    // views
    renderView = () => {
        const { headimg, nickname, createdTime } = this.props.navigation.state.params
        return (
            <View style={{ flex: 1 }}>
                <View style={styles.wrap}>
                    <ProfileInfo
                        headImg={headimg}
                        name={nickname}
                        createTime={util.format(this.state.clientInfo.createdTime, "YYYY-MM-DD")}>
                    </ProfileInfo>
                    <MultiView status={this.state.loadingStatus} renderContentView={this.relateGoodsView} />
                </View>
            </View>
        )
    }
    relateGoodsView = () => {
        return (
            <View style={[styles.box, styles.goodsBox]}>
                <View>
                    <Text style={{ fontSize: Display.w1(18), marginBottom: Display.w1(16), color: "#37424d" }}>
                        关联商品
                    </Text>
                </View>
                <View style={{ marginBottom: Display.w1(16), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 12, color: "#a0a0a0" }}>
                        最近30天记录
                     </Text>
                    <View style={styles.changeTimeItem}>
                        <TeamTimeSelect fontSize={12} tintColor={"#9fa6ab"} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime} />
                    </View>
                </View>
                <View style={{ flex: 1 }}>
                    <PageClientFlatList
                        data={this.state.relateGoods}
                        isRefreshing={this.state.isRefreshing}
                        isSuccessGetMore={this.state.isSuccessAllData}
                        itemView={this.GoodItemView}
                        clientOnRefresh={this.clientOnRefresh}
                        getMoreClientList={this.getMoreClientList}
                        isShowEmpty={this.state.isShowEmpty}
                    />
                </View>
            </View>
        )
    }
    GoodItemView = (item, index) => {
        const { url, title, orderCount, orderAmount, brokerage, beginTime } = item
        let uri = url ? JSON.parse(url).illustration[0] : ''
        return (
            <TouchableOpacity key={index}>
                <View style={styles.GoodITem}>
                    <View style={[styles.marginRight, styles.goodImgBox]}>
                        <Image
                            style={styles.goodImg}
                            source={api.toSource(uri)}
                        />
                    </View>
                    <View>
                        <Text style={styles.contentFont}>{title}</Text>
                        <View style={[styles.inventory]}>
                            <Text style={[styles.littleFont, styles.numFont]}>
                                数量: {orderCount}
                            </Text>
                            <Text style={[styles.littleFont, styles.totalFont]}>
                                总价: ¥{util.fen2yuan(orderAmount)}
                            </Text>
                            
                        </View>
                        <View>
                            <Text style={styles.littleFont}>
                                带来的提成: ¥{util.fen2yuan(brokerage) ? util.fen2yuan(brokerage) : 0}
                            </Text>
                        </View>
                        <View>
                            <Text style={styles.bottomTimeFont}>
                                {util.timeChangeDateNoTicket(beginTime)}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }
    // 2.apis
    apiGetRelatedCustomerProduct = () => {
        let params = {
            userCode: this.state.userCode,
            storeCode: this.state.storeCode,
            customerCode: this.state.customerCode,
            beginDate: this.state.beginDate,
            endDate: this.state.endDate,
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit
        }
        getRelatedCustomerProduct(params, this.getProductSuccess, this.getProductError)
    }
    getProductSuccess = (status, resultCode, message, data) => {
        console.log('商品列表:', data)
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false
        })
        if (data) {
            if (data.list.length > 0) {
                let tempData = this.state.isHandleRefresh ? data.list : [...this.state.relateGoods, ...data.list]
                this.setState({
                    relateGoods: tempData,
                    isHandleRefresh: false
                })
            } else {
                if (this.state.pageIndex > 1) {
                    this.setState({
                        isSuccessAllData: true
                    })
                } else {
                    this.setState({
                        isShowEmpty: true
                    })
                }
            }
        }
        
    }
    // 3. data active
    clientOnRefresh = () => {
        this.setState({
            pageIndex: 1,
            // pageLimit: 10,
            // relateGoods: [],
            isHandleRefresh: true
        }, () => {
            this.apiGetRelatedCustomerProduct()
        })
    }
    getMoreClientList = () => {
        if (this.state.isRefreshing) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex
        }, () => {
            this.apiGetRelatedCustomerProduct()
        })
    }
    changeTime = (beginTime, endTime) => {
        this.setState({
            beginDate: beginTime,
            endDate: endTime,
            pageIndex: 1,
            relateGoods: [],
            isRefreshing: true
        }, () => {
            this.apiGetRelatedCustomerProduct()
        })
    }

}
const styles = StyleSheet.create({
    bottomTimeFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#d8d8d8',
        textAlign: 'right',
        width: Display.w1(240)
    },
    contentFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#323232'
    },
    marginRight: {
        marginRight: Display.w1(10)
    },
    wrap: {
        flex: 1,
        alignItems: 'center',
        paddingTop: Display.w1(12)
    },
    box: {
        width: Display.w1(343),
        backgroundColor: "#ffffff",
        padding: Display.w1(16),
        borderRadius: Display.w1(12),
        // flex: 1
    },
    profileInfoBox: {
        alignItems: 'center',
        height: Display.w1(160)
    },
    goodsBox: {
        marginTop: Display.w1(16),
        flex: 1,
        marginBottom: Display.w1(16)
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(18),
        marginTop: Display.w1(8),
        marginBottom: Display.w1(8),
        color: '#323232'
    },
    timeFont: {
        fontSize: util.displayFontSizeLock(12),
        color: "#808080",
        paddingLeft: Display.w1(12),
        paddingRight: Display.w1(12),
        backgroundColor: '#f6f6f6',
        borderRadius: Display.w1(11)
    },
    GoodITem: {
        flexDirection: 'row',
        marginBottom: Display.w1(17),
        alignItems: 'center',
        borderBottomWidth: 1,
        borderStyle: "solid",
        borderColor: "#f4f4f4",
        paddingBottom: Display.w1(12),
    },
    inventory: {
        flexDirection: 'row',
        marginTop: 4,
        marginBottom: 1,
        width: '100%'
    },
    littleFont: {
        fontSize: util.displayFontSizeLock(11),
        color: "#808080",
    },
    numFont: {
        borderRightWidth: 1,
        borderColor: 'rgba(200, 200, 200, 0.2)',
        borderStyle: 'solid'
    },
    totalFont: {
        marginRight: Display.w1(22),
        marginLeft: Display.w1(22)
    },
    headImage: {
        width: Display.w1(72),
        height: Display.w1(72),
        borderRadius: Display.w1(36)
    },
    headImageBox: {
        width: Display.w1(72),
        height: Display.w1(72),
        borderRadius: Display.w1(36),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },
    goodImgBox: {
        width: Display.w1(54),
        height: Display.w1(54),
        borderRadius: Display.w1(12),
        backgroundColor: 'rgba(100, 100, 100, 0.2)'
    },
    goodImg: {
        width: Display.w1(54),
        height: Display.w1(54),
        borderRadius: Display.w1(12)
    }
})
