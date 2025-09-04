import React, { Component } from 'react'
import { View, Text, FlatList, RefreshControl, Dimensions, Alert, DeviceEventEmitter } from 'react-native'
// 1.components
import NavView from '../../core/NavView'
import TitleBar from '../../component/TitleBar'
import SearchBar from '../components/ComponentSearchBar'
import { headerStyles, copartnerListStyles } from './styles/CopartnerListByMoreStyles'
import CVolumeSelect from "../components/CVolumeSelect"
import TeamTimeSelect from "../TeamTimeSelect"
import NomalEmpty from "../../empty/NomalEmpty"
import CopartnerItem from './components/copartnerByBusiness'
import PageClientFlatList from '../components/PageClientFlatList'
import MultiView from "../../component/multiview"

// 2. tools
import Display from '../../core/Display'
import api from "../../core/api";
import { getTteamCount } from "../../core/api/BusinessManage"
// 3.contacts
const ITEM_HEIGHT = Display.w1(134)
const wWidth = Display.w1(343)
import { getClientsListByMerchantId } from '../../core/api/TeamManage/index'


export default class CopartnerListByMore extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            startTime: null,
            endTime: null,
            searchKey: null,
            orderSaleStatus: 'desc',
            orderPercentageStatus: 'UnActive',
            orderBy: 'orderCount',
            clientListData: [],
            pageIndex: 1,
            pageLimit: 8,
            isRefreshing: false,
            isSuccessAllData: false,
            isShowEmpty: false,
            isHandleRefresh: false,
            loadingStatus: 'loading'
        }
    }
    componentWillMount() {
        this.updateTeamManage = DeviceEventEmitter.addListener('updateTeamManage', () => {
            this.clientOnRefresh('desc')
            return
        })
        this.apiGetSaleBank('desc')
    }
    render() {
        return (
            <View style={headerStyles.containers}>
                <TitleBar leftView={this.getBackView()} titleView={'旗下精英'} />
                {this.headerView()}
                <MultiView status={this.state.loadingStatus} renderContentView={this.ClientListView} />
            </View>
        )
    }
    ClientListView = () => {
        return (
            <View style={headerStyles.containers}>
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
    ClientItemView = (item, index) => {
        return (
            <View style={[headerStyles.containers, headerStyles.flexRowCenter]}>
                <View style={[headerStyles.mainWidth, headerStyles.bgColor, copartnerListStyles.itemContianer]}>
                    <CopartnerItem data={item} navRouter={this.navCopartnerDetail} index={index}></CopartnerItem>
                </View>
            </View>

        )
    }
    headerView = () => {
        return (
            <View style={[headerStyles.bgColor]}>
                <View style={[headerStyles.flexRowCenter]}>
                    {this.searchView()}
                </View>
                <View style={[headerStyles.flexRowCenter]}>
                    <View style={[headerStyles.flexRow, headerStyles.flexRowSpace, headerStyles.conditionBox]}>
                        <View style={[headerStyles.flexRow, headerStyles.flexRowSpace, headerStyles.volumeSelectBox]}>
                            <CVolumeSelect status={this.state.orderSaleStatus} changCurrentBtn={this.changSaleCurrentBtn} text={'订单量'}></CVolumeSelect>
                            <CVolumeSelect status={this.state.orderPercentageStatus} changCurrentBtn={this.changOrderCurrentBtn} text={'销售额'}></CVolumeSelect>
                        </View>
                        <View>
                            <TeamTimeSelect fontSize={12} tintColor={"#9fa6ab"} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime} />
                        </View>
                    </View>
                </View>

            </View>
        )
    }
    searchView = () => {
        return (
            <View style={[headerStyles.mainWidth]}>
                <SearchBar onChangedContent={this.onChangedContent} search={this.getSearch} autoFocus={false}></SearchBar>
            </View>
        )
    }
    // apis
    apiGetSaleBank = (rank) => {
        let newParams = {
            storeCode: api.d.user ? api.d.user.merchantCode : "",
            orderBy: this.state.orderBy,
            rank: rank === 'UnActive' ? null : rank,
            beginDate: this.state.startTime,
            endDate: this.state.endTime,
            searchKey: this.state.searchKey,
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit
        }
        console.log(newParams.pageIndex)
        console.log(newParams)
        
        getClientsListByMerchantId(newParams, this.getClientsSuccess, this.getClientsError)
    }
    getClientsSuccess = (status, resultCode, message, data) => {
        console.log('旗下精英列表查看', data)
        this.setState({
            isRefreshing: false,
            loadingStatus: 'content'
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
    getClientsError = (status, resultCode, message, data) => {
        console.log(message)
        this.setState({
            isRefreshing: false,
            isSuccessAllData: true,
            loadingStatus: 'content',
            isShowEmpty: true
        })
    }
    // data active
    changSaleCurrentBtn = () => {
        if (this.state.isRefreshing) return
        this.setState({
            orderBy: 'orderCount',
            orderSaleStatus: this.state.orderSaleStatus === 'asc' ? 'desc' : 'asc',
            orderPercentageStatus: 'UnActive',
            isRefreshing: true,
            // loadingStatus: 'loading',
            clientListData: [],
            pageIndex: 1,
            pageLimit: 8
        }, () => {
            this.apiGetSaleBank(this.state.orderSaleStatus)
        })
    }
    changOrderCurrentBtn = () => {
        if (this.state.isRefreshing) return
        this.setState({
            orderBy: 'orderAmount',
            orderPercentageStatus: this.state.orderPercentageStatus === 'asc' ? 'desc' : 'asc',
            orderSaleStatus: 'UnActive',
            isRefreshing: true,
            // loadingStatus: 'loading',
            clientListData: [],
            pageIndex: 1,
            pageLimit: 8
        }, () => {
            this.apiGetSaleBank(this.state.orderPercentageStatus)
        })
    }
    changeTime = (startTime, endTime) => {
        if (this.state.isRefreshing) return
        let rank =  this.state.orderSaleStatus === 'UnActive' ? this.state.orderPercentageStatus : this.state.orderSaleStatus
        this.setState({
            startTime: startTime,
            endTime: endTime,
            isRefreshing: true,
            pageIndex: 1,
            pageLimit: 8,
            clientListData: []
        }, () => {
            this.apiGetSaleBank(rank)
        })

    }
    getMoreClientList = () => {
        // 如果当前是查看销售情况的状态就取销售状态的rank
        if (this.state.isRefreshing) return
        let rank =  this.state.orderSaleStatus === 'UnActive' ? this.state.orderPercentageStatus : this.state.orderSaleStatus
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isRefreshing: false
        }, () => {
            this.apiGetSaleBank(rank)
        })
    }
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            isRefreshing: true,
            pageIndex: 1,
            pageLimit: 8,
            isHandleRefresh: true
        }, () => {
            this.apiGetSaleBank()
        })
    }
    getSearch = (e) => {
        if (this.state.isRefreshing) return
        this.setState({
            searchKey: e,
            isRefreshing: true,
            pageIndex: 1,
            pageLimit: 8,
            clientListData: []
        }, () => {
            this.apiGetSaleBank('asc')
        })

    }
    onChangedContent = (e) => {
        if (this.state.isRefreshing) return
        let rank =  this.state.orderSaleStatus === 'UnActive' ? this.state.orderPercentageStatus : this.state.orderSaleStatus
        if (!e) {
            this.setState({
                clientListData: [],
                pageIndex: 1,
                searchKey: null,
                isRefreshing: true,
            }, () => {
                this.apiGetSaleBank(rank)
            })
        }
    }
    // routers
    navCopartnerDetail = (copartnerInfo) => {
        this.openView('CopartnerDetailByCompany', {copartnerInfo})
    }
}
