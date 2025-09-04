import React, { Component } from 'react';
import {
    View, Text, StyleSheet, FlatList, Alert, RefreshControl, Dimensions, DeviceEventEmitter, Image, TouchableOpacity
} from 'react-native';
import NavView from "../../core/NavView";
// 1.components
import TitleBar from "../../component/TitleBar";
import ClientItem from "../TeamGround/components/ClientItem";
import MultiView from "../../component/multiview";
import SearchCard from "./components/SearchCard";
import TeamTimeSelect from "../TeamTimeSelect";
import CVolumeSelect from "../components/CVolumeSelect";
import PageClientFlatList from '../components/PageClientFlatList'

import CopartnerItem from '../TeamManage/components/copartnerByBusiness'



// 2.tools
import api from "../../core/api";
import { getTteamCount } from "../../core/api/BusinessManage";
import { getClientsListByMerchantId } from '../../core/api/TeamManage/index'

import Display from "../../core/Display";
// 3.contains
const ITEM_HEIGHT = Display.w1(134)
const wWidth = Display.w1(343)


// 1. compenents - pack sorkBox

export default class OwnerClients extends NavView{
    constructor(props) {
        super(props)
        const { merchantCode } = props.navigation.state.params
        this.state = {
            clients: [],
            isGetMoreing: false, // 是否正在做获取更多数据的操作
            // 2.0
            storeCode: merchantCode,
            startTime: null,
            endTime: null,
            searchKey: '',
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
        this.apiGetSaleBank('desc')
    }
    // 1. views
    render() {
        return (
            <View style={[{flex: 1}]}>
                <TitleBar leftView={this.getBackView()}  titleView={'旗下精英'}></TitleBar>
                {
                    this.searBarBoxView()
                }
                <MultiView status={this.state.loadingStatus} renderContentView={this.renderView} />
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={[{flex: 1}]}>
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
            <View style={[styles.containers, styles.flexRowCenter]}>
                <View style={[styles.mainWidth, styles.bgColor, styles.itemContianer]}>
                    <CopartnerItem activeOpacity={1} data={item} navRouter={this.navCopartnerDetail} index={index}></CopartnerItem>
                </View>
            </View>
        )
    }
    searBarBoxView = () => {
        return (
            <View style={{backgroundColor: 'white'}}>
                <View  style={[styles.inTheMiddle]}>
                    {/* <SearchBar search={this.getSearch} autoFocus={false} backgroundColor={'white'}></SearchBar> */}
                    <SearchCard 
                        placeHolder={'输入合伙人名字关键字搜索'}
                        // navSearch={this.navSearch}
                        search={this.getSearch}
                        autoFocus={false}
                        backgroundColor={'white'}
                        isInput={true}
                        onChangedContent={this.onChangedContent}
                        navScan={this.navScan}
                        searchType={'scan'}></SearchCard>
                </View>
                <View style={[styles.flexRowCenter]}>
                    <View style={[styles.flexRow, styles.flexRowSpace, styles.conditionBox]}>
                        <View style={[styles.flexRow, styles.flexRowSpace, styles.volumeSelectBox]}>
                            <CVolumeSelect status={this.state.orderSaleStatus} changCurrentBtn={this.changSaleCurrentBtn} text={'销售量'}></CVolumeSelect>
                            <CVolumeSelect status={this.state.orderPercentageStatus} changCurrentBtn={this.changOrderCurrentBtn} text={'提成收入'}></CVolumeSelect>
                        </View>
                        <View>
                            <TeamTimeSelect fontSize={12} tintColor={"#9fa6ab"} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime} />
                        </View>
                    </View>
                </View>
            </View>
        )
    }

    // 2. api start
    // —————————获取旗下精英—————————
    apiGetSaleBank = (rank) => {
        let newParams = {
            storeCode: this.state.storeCode,
            orderBy: this.state.orderBy,
            rank: rank === 'UnActive' ? null : rank,
            beginDate: this.state.startTime,
            endDate: this.state.endTime,
            searchKey: this.state.searchKey,
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit,
            userCode: api.d.user ? api.d.user.code : ""
        }
        getClientsListByMerchantId(newParams, this.getClientsSuccess, this.getClientsError)
    }
    getClientsSuccess = (status, resultCode, message, data) => {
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
        this.setState({
            isSuccessAllData: true,
            isRefreshing: false,
            loadingStatus: 'content'
        })
    }
    
    // 3. active data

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
            orderBy: 'commission',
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
        console.log(startTime, 'and', endTime)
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
            isHandleRefresh: true,
            pageIndex: 1,
            pageLimit: 8,
        }, () => {
            this.apiGetSaleBank()
        })
    }
    getSearch = (e) => {
        if (this.state.isRefreshing) return
        let rank =  this.state.orderSaleStatus === 'UnActive' ? this.state.orderPercentageStatus : this.state.orderSaleStatus
        this.setState({
            searchKey: e,
            isRefreshing: true,
            pageIndex: 1,
            clientListData: [],
        }, () => {
            this.apiGetSaleBank(rank)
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
    // 4. routers
    navClient = () => {
        Alert.alert('我要跳转')
    }
    navSearch = () => {
        this.props.navigation.navigate('TeamAgentRelationSearch', {
            code: '2041726229817104194'
        })
    }
    navScan = () => {
        this.props.navigation.navigate('Scan')
    }
    navCopartnerDetail = (copartnerInfo) => {
        return
    }

}

const styles = StyleSheet.create({
    containers: {
        flex: 1
    },
    bgColor: {
        backgroundColor: 'white'
    },
    littleFontColor: {
        color: '#808080'
    },
    mainWidth: {
        width: wWidth
    },
    itemContianer: {
        marginBottom: Display.w1(8),
        borderRadius: Display.w1(8)
    },
    searchBox: {
        backgroundColor: 'red',
        marginTop: Display.w1(12),
        marginBottom: Display.w1(12),
        width: Display.w1(311),
    },
    scanImgBox: {
        tintColor: "#ffffff",
        width: Display.w1(17),
        height: Display.w1(17)
    },
    inTheMiddle: {
        justifyContent: 'center',
        alignContent: 'center',
        flexDirection: 'row',
    },
    sortBox: {
        paddingTop: Display.w1(10),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16)
    },
    marginBottom: {
        marginBottom: Display.w1(8)
    },
    itemCenter: {
        alignItems: 'center'
    },
    mainBox: {
        paddingTop: Display.w1(10),
    },
    rowSpaceBetween: {
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'space-between'
    },
    percentageItem: {
        marginLeft: Display.w1(43)
    }, flexRowCenter: {
        justifyContent: 'center',
        flexDirection: 'row'
    },
    flexRow: {
        flexDirection: 'row'
    },
    flexRowSpace: {
        justifyContent: 'space-between'
    },
    conditionBox: {
        marginTop: Display.w1(22),
        marginBottom: Display.w1(7),
        width: wWidth
    },
    volumeSelectBox: {
        width: Display.w1(140)
    },
})
