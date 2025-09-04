import React, { Component } from 'react'
import { View, Text, Dimensions, FlatList, RefreshControl, Image, Alert, TouchableOpacity } from 'react-native'
// 1.components
import NavView from '../../core/NavView'
import TitleBar from '../../component/TitleBar'
import SearchBar from '../components/ComponentSearchBar'
import TeamTimeSelect from "../TeamTimeSelect"
import { comStyles, clientsStyles, headerStyles } from './styles/CllientListByCopartnerStyles'
import PageClientFlatList from '../components/PageClientFlatList'
import MultiView from "../../component/multiview"


// 2. tools
import Display from '../../core/Display'
import api from "../../core/api";
import util from "../../core/util"

// 3.contans
const ITEM_HEIGHT = Display.w1(134)
const wWidth = Display.w1(343)
const { height, width } = Dimensions.get('window')
import { getClientsByPartner, UpdateBindCustomerRelation, UpdateUnBindCustomerRelation } from "../../core/api/TeamManage/index"


class HeaderView extends Component {
    constructor(props) {
        super(props)
        this.state = {
            placeholderString: '搜索客户关键字',
            startTime: '',
            endTime: ''
        }
    }
    render() {
        return (
            <View style={[headerStyles.bgWhie, comStyles.flexColumnCenter,]}>
                {this.RenderView()}
            </View>
        )
    }
    RenderView = () => {
        return (
            <View>
                {this.SearchView()}
                {this.optionview()}
            </View>
        )
    }
    SearchView = () => {
        return (
            <View style={[comStyles.flexColumnCenter, headerStyles.searchBox]}>
                <View style={[comStyles.mainWidth]}>
                    <SearchBar onChangedContent={this.onChangedContent} placeholderString={this.state.placeholderString} search={this.getSearch} autoFocus={false}></SearchBar>
                </View>
            </View>
        )
    }
    optionview = () => {
        return (
            <View style={[comStyles.flewRow, comStyles.flexSpaceBetween, headerStyles.optionBox]}>
                <Text style={[comStyles.subFont]}>
                    最近7天记录
                </Text>
                <View>
                    <TeamTimeSelect fontSize={12} tintColor={"#9fa6ab"} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime} />
                </View>
            </View>
        )
    }
    // data active
    getSearch = (e) => {
        this.props.getSearch(e)
    }
    onChangedContent = (e) => {
        this.props.onChangedContent(e)
    }
    changeTime = (startTime, endTime) => {
        this.props.changeTime(startTime, endTime)
    }


}
export default class ClientListByCopartner extends NavView {
    constructor(props) {
        super(props)
        const { code, isShowButton } = props.navigation.state.params
        this.state = {
            clientListData: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isShowEmpty: false,
            isHandleRefresh: false,
            isGetMoreIng: false,
            beginDate: null,
            endData: null,
            searchKey: null,
            pageIndex: 1,
            pageLimit: 10,
            loadingStatus: 'loading',
            userCode: code,
            isShowButton: isShowButton
        }
    }
    componentWillMount() {
        this.apiGetClientsByPartner()
    }
    render() {
        return (
            <View style={comStyles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'客户关系'} />
                <View style={comStyles.container}>
                    <HeaderView onChangedContent={this.onChangedContent} changeTime={this.changeTime} getSearch={this.getSearch}></HeaderView>
                    {/* {
                        this.RenderView()
                    } */}
                    <MultiView status={this.state.loadingStatus} renderContentView={this.RenderView} />
                </View>
            </View>
        )
    }
    RenderView = () => {
        return (
            <View style={comStyles.container}>
                <PageClientFlatList
                    data={this.state.clientListData}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.ClientView}
                    clientOnRefresh={this.clientOnRefresh}
                    getMoreClientList={this.getMoreClientList}
                    isShowEmpty={this.state.isShowEmpty}
                />
            </View>
        )
    }
    ClientView = (item, index) => {
        const { orderAmount, headimg, nickname, orderCount, isBind, createdTime, code } = item
        return (
            <View style={[comStyles.container, { flexDirection: 'row', justifyContent: 'center' }]}>
                <View style={[clientsStyles.clientBox, headerStyles.bgWhie, comStyles.flewRow]}>
                    <View style={clientsStyles.headimgBox}>
                        <Image style={clientsStyles.headimg} source={api.toSource(headimg)}></Image>
                    </View>
                    <View style={clientsStyles.profileBox}>
                        <View style={[comStyles.flewRow, comStyles.flexSpaceBetween]}>
                            <Text style={clientsStyles.nameFont}>
                                {nickname}
                            </Text>
                            {
                                this.state.isShowButton ? this.isBindButton(isBind, code) : this.isBindShow(isBind)
                            }

                        </View>
                        <View style={[comStyles.flewRow, comStyles.flexSpaceBetween, clientsStyles.orderInfoBox]}>
                            <View style={[comStyles.flewRow]}>
                                <Text style={comStyles.subFont}>
                                    购买数量 {orderCount}
                                </Text>
                                <Text style={[comStyles.subFont, clientsStyles.tatalPriceFont]}>
                                    总价 ¥{util.fen2yuan(orderAmount)}
                                </Text>
                            </View>
                            <Text style={comStyles.subFont}>
                                {util.timeChangeDateNoTicket(createdTime)}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        )
    }
    isBindButton = (isBind, code) => {
        return (
            <TouchableOpacity style={isBind === 0 ? clientsStyles.unbuttonBox: clientsStyles.buttonBox} onPress={() =>  isBind === 0 ? this.isBind(code) : this.unBind(code)}>
                <Text style={[clientsStyles.buttonFont, {color: isBind === 0 ? '#2E6DFF' : '#A0A0A0'}]}>
                    { isBind === 0 ? '绑定' : '解除绑定' }
                </Text>
            </TouchableOpacity>
        )
    }
    isBindShow = (isBind) => {
        return (
            <View>
                <Text style={{  color: isBind === 0 ? '#aaaaaa' : '#45adfd' }}>
                    { isBind === 0 ? '未绑定' : '已绑定' }
                </Text>
            </View>
        )
    }
    // apis
    apiGetClientsByPartner = () => {
        const newParams = {
            storeCode: api.d.user ? api.d.user.merchantCode : "",
            beginDate: this.state.beginDate,
            endDate: this.state.endDate,
            userCode: this.state.userCode,
            searchKey: this.state.searchKey === '' ? null : this.state.searchKey,
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit
        }
        console.log(newParams.pageIndex)
        console.log(newParams)
        getClientsByPartner(newParams, this.GetClientsSuccess, this.GetClientsError)
    }
    GetClientsSuccess = (status, resultCode, message, data) => {
        console.log(data)
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isGetMoreIng: false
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
                        isSuccessAllData: true,
                    })
                } else {
                    this.setState({
                        isShowEmpty: true
                    })
                }
            }
        }


    }
    GetClientsError = (status, resultCode, message, data) => {
        this.setState({
            isSuccessAllData: true,
            isRefreshing: false,
            loadingStatus: 'content',
            isGetMoreIng: false
        })
    }
    // -----企业帮业务员绑定用户--------
    apiUpdateBindCustomerRelation = (customerCode) => {
        const newParams = {
            storeCode: api.d.user ? api.d.user.merchantCode : "",
            partnerCode: this.state.userCode,
            customerCode: customerCode
        }
        UpdateBindCustomerRelation(newParams, this.updateBindSuccess, this.updateBindError)
    }
    updateBindSuccess = (status, resultCode, message, data) => {
        this.setState({
            pageIndex: 1,
            pageLimit: 8,
            clientListData: []
        }, () => {
            this.apiGetClientsByPartner()
        })
    }
    updateBindError = () => { }
    // -------企业帮业务员解除绑定--------
    apiUpdateUnBindCustomerRelation = (customerCode) => {
        const newParams = {
            storeCode: api.d.user ? api.d.user.merchantCode : "",
            customerCode: customerCode
        }
        UpdateUnBindCustomerRelation(newParams, this.updateUnBindSuccess, this.updateUnBindError)
    }
    updateUnBindSuccess = (status, resultCode, message, data) => {
        this.setState({
            pageIndex: 1,
            pageLimit: 8,
            clientListData: [],
        }, () => {
            this.apiGetClientsByPartner()
        })
    }
    updateUnBindError = () => { }
    // data active
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            pageLimit: 8,
            isRefreshing: true,
            isHandleRefresh: true
        }, () => {
            this.apiGetClientsByPartner()
        })
    }
    getMoreClientList = () => {
        // return
        if (this.state.isGetMoreIng || this.state.isRefreshing) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isGetMoreIng: true
        }, () => {
            this.apiGetClientsByPartner()
        })
    }
    changeTime = (beginDate, endDate) => {
        console.log('开始时间：', beginDate)
        console.log('结束时间：', endDate)
        this.setState({
            beginDate: beginDate,
            endDate: endDate,
            pageIndex: 1,
            pageLimit: 8,
            clientListData: [],
            isRefreshing: true
        }, () => {
            this.apiGetClientsByPartner()
        })
    }
    getSearch = (e) => {
        this.setState({
            searchKey: e,
            pageIndex: 1,
            pageLimit: 8,
            clientListData: [],
            isRefreshing: true
        }, () => {
            this.apiGetClientsByPartner()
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
                this.apiGetClientsByPartner()
            })
        }
    }

    isBind = (customerCode) => {
        this.setState({
            isRefreshing: true
        }, () => {
            this.apiUpdateBindCustomerRelation(customerCode)
        })

    }
    unBind = (customerCode) => {
        this.setState({
            isRefreshing: true
        }, () => {
            this.apiUpdateUnBindCustomerRelation(customerCode)
        })

    }

}
