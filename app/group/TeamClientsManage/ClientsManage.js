import React, { Component } from 'react'
import {
    View, Text,
    Dimensions, FlatList, StyleSheet, Image, TouchableOpacity,
    RefreshControl, Alert
} from 'react-native'
// 1.components
import NavView from '../../core/NavView'
import TitleBar from '../../component/TitleBar'
import SearchBar from '../components/ComponentSearchBar'
import PageSearchAndChangeTIme from '../components/PageSearchAndChangeTIme'
import PageClientFlatList from '../components/PageClientFlatList'
const { height, width } = Dimensions.get('window')
import { comStyles } from './styles/comStyles'
import Display from '../../core/Display'
import MultiView from "../../component/multiview"
// 2. contents
import { getCustomers } from '../../core/api/CompanyClientManage/index'
import api from "../../core/api"
import util from "../../core/util"

const ITEM_HEIGHT = Display.w1(134)



export default class CopartnerListByMore extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            clientListData: [],
            array: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isShowEmpty: false,
            isHandleRefresh: false,
            beginDate: null,
            endDate: null,
            searchKey: null,
            pageIndex: 1,
            pageLimit: 10,
            loadingStatus: 'loading'
        }
    }

    componentWillMount() {
        this.apiGetCustomers()
    }
    render() {
        return (
            <View style={styles.container}>
                <TitleBar
                    leftView={this.getBackView()}
                    titleView={'企业客户管理'} />
                <PageSearchAndChangeTIme
                    onChangedContent={this.onChangedContent}
                    placeholderString={'搜索客户关键字'}
                    search={this.getSearch}
                    changeTime={this.changeTime} />
                <View style={styles.container}>
                    <MultiView status={this.state.loadingStatus} renderContentView={this.ClientsListView} />
                </View>
            </View>
        )
    }
    ClientsListView = () => {
        return (
            <View style={styles.container}>
                <PageClientFlatList
                    data={this.state.clientListData}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.ClientItemView}
                    clientOnRefresh={this.clientOnRefresh}
                    getMoreClientList={this.getMoreClientList}
                    isShowEmpty={this.state.isShowEmpty}
                />
            </View> 
        )
    }
    ClientItemView = (item, key) => {
        const { orderAmount, orderCount, headimg, nickname, bandName, createdTime, isBind } = item
        return (
            <TouchableOpacity key={key} onPress={() => this.navClientDetail(item)} style={[comStyles.flexRow, comStyles.flexJustifyCenter]}>
                <View style={[comStyles.flexRow, styles.clientCard]}>
                    <View style={styles.headimgBox}>
                        <Image style={[comStyles.headimg]} resizeMode={'cover'} source={ api.toSource(headimg) }></Image>
                    </View>
                    <View style={styles.profileBox}>
                        <View style={[comStyles.flexRow, comStyles.flexSpaceBetween]}>
                            <Text style={[comStyles.nameFont, { width: Display.w1(150) }]} numberOfLines={1}>
                                { nickname }
                            </Text>
                            <View >
                                {
                                    isBind !== 0 ?
                                        <View style={[comStyles.flexRow, comStyles.flexSpaceBetween]}>
                                            <Image style={comStyles.iconBox} source={require("../../img/ground/icon_client_20_blue.png")}></Image>
                                            <Text style={{ width: Display.w1(80)}} numberOfLines={1}> {bandName} </Text>
                                        </View> :
                                        <View style={comStyles.subFontBox}><Text style={[comStyles.subFont, { lineHeight: Display.w1(20) }]}>未绑定</Text></View>
                                }
                            </View>
                        </View>
                        <View style={[comStyles.flexRow, comStyles.flexSpaceBetween, styles.orderBox]}>
                            <View style={[comStyles.flexRow]}>
                                <View style={[comStyles.borderRight, { paddingRight: Display.w1(4) }]}>
                                    <Text style={[comStyles.subFont]}>购买数量 {orderCount}</Text>
                                </View>
                                <Text style={[comStyles.subFont, { marginLeft: Display.w1(5) }]}>总价 ¥{util.fen2yuan(orderAmount)}</Text>
                            </View>
                            <Text style={[comStyles.subFont]}>
                                {util.timeChangeDateNoTicket(createdTime)}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }
    // apis
    apiGetCustomers = () => {
        const params = {
            storeCode: api.d.user ? api.d.user.merchantCode : "",
            searchKey: this.state.searchKey === '' ? null : this.state.searchKey,
            beginDate: this.state.beginDate,
            endDate: this.state.endDate,
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit
        }
        console.log(params)
        getCustomers(params, this.getCustomersSuccess, this.getCustomersError)
    }
    getCustomersSuccess = (status, resultCode, message, data) => {
        console.log(data)
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false
        })
        if (data) {
            if (data.list.length > 0) {
                let tempClientList = this.state.isHandleRefresh ? data.list: [...this.state.clientListData, ...data.list]
                this.setState({
                    clientListData: tempClientList,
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
    getCustomersError = (status, resultCode, message, data) => {
        console.log(resultCode)
        console.log(message)
    }
    // data active 
    getSearch = (e) => {
        this.setState({
            searchKey: e,
            pageIndex: 1,
            pageLimit: 10,
            clientListData: [],
            loadingStatus: 'loading',
            isRefreshing: true,
        }, () => {
            this.apiGetCustomers()
        })
    }

    onChangedContent = (e) => {
        if (this.state.isRefreshing) return
        if (!e) {
            this.setState({
                clientListData: [],
                pageIndex: 1,
                searchKey: null,
                isRefreshing: true,
            }, () => {
                this.apiGetCustomers()
            })
        }
    }

    changeTime = (e) => {
        console.log(e.startTime, e.endTime)
        this.setState({
            beginDate: e.startTime,
            endDate: e.endTime,
            pageIndex: 1,
            pageLimit: 10,
            clientListData: [],
            loadingStatus: 'loading'
        }, () => {
            this.apiGetCustomers()
        })

    }
    getMoreClientList = () => {
        if (this.state.isRefreshing) return
        let TempPageIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: TempPageIndex
        }, () => {
            this.apiGetCustomers()
        })
    }
    clientOnRefresh = () => {
        this.setState({
            // beginDate: null,
            // endDate: null,
            pageIndex: 1,
            pageLimit: 10,
            // clientListData: [],
            isHandleRefresh: true
        }, () => {
            this.apiGetCustomers()
        })
    }
    // routers
    navClientDetail = (item) => {
        this.openView('ClientDetailByCompany', { item })
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    clientList: {
        paddingTop: Display.w1(8)
    },
    item: {
        padding: 10,
        fontSize: 18,
        height: 44,
    },
    clientCard: {
        backgroundColor: 'white',
        paddingTop: Display.w1(20),
        paddingBottom: Display.w1(20),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16),
        borderRadius: Display.w1(10),
        marginBottom: Display.w1(8),
        width: Display.w1(343)
    },
    headimgBox: {
        width: Display.w1(40),
        height: Display.w1(40),
        marginRight: Display.w1(8)
    },
    profileBox: {
        flex: 1
    },
    orderBox: {
        marginTop: Display.w1(8)
    }
})
