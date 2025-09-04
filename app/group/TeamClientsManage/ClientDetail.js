import React, { Component } from 'react'
import { View, Text, Image, Alert } from 'react-native'
// 1.components
import NavView from '../../core/NavView'
import TitleBar from '../../component/TitleBar'
import { comStyles, detailStyle } from './styles/comStyles';
import Display from '../../core/Display'
import PageClientFlatList from '../components/PageClientFlatList'
import PageCopartnerItem from './components/PageCopertnerItem'
import ComponentTapMenus from './components/ComponentTapMenus'
import PageProductList from './components/PageProductList'
import MultiView from "../../component/multiview"
import Toast from "react-native-root-toast"

// 2. contact
import { getPartnerByCustomer, getProductByCustomer, updateBindCustomerRelation, delCustomerRelation } from '../../core/api/CompanyClientManage/index'
import api from "../../core/api";
import util from "../../core/util";



const ClientInfo = (data) => {
    const { headImg, nickName, createTime } = data
    return (
        <View style={[comStyles.flexCenter, detailStyle.clientInfoCard]}>
            <View style={[comStyles.flexRow, comStyles.flexJustifyCenter]}>
                <Image style={[detailStyle.headImgBox]}
                    resizeMode={'cover'}
                    source={api.toSource(headImg)}></Image>
            </View>
            <View style={[comStyles.flexRow, comStyles.flexJustifyCenter, detailStyle.nameFontBox]}>
                <Text style={detailStyle.nameFont}>
                    {nickName}
                </Text>
            </View>
            <View style={[comStyles.flexRow, comStyles.flexJustifyCenter]}>
                <Text style={comStyles.subFont}>
                    {util.timeChangeDateNoTicket(createTime)}
                </Text>
            </View>
        </View>
    )
}
export default class CopartnerListByMore extends NavView {
    constructor(props) {
        super(props)
        const { code, headimg, nickname, createdTime } = props.navigation.state.params.item
        this.state = {
            ClientInfoData: {
                headImg: headimg,
                nickName: nickname,
                createTime: createdTime
            },
            clientListData: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isShowEmpty: false,
            isHandleRefresh: false,
            loadingStatus: 'loading',
            currentIndex: 0, // 当前查看的列表
            currentClientIndex: null, // 当前选中的业务员
            getCostumerData: {
                storeCode: api.d.user ? api.d.user.merchantCode : "",
                customerCode: code,
                pageIndex: 1,
                pageLimit: 10
            },
            customerCode: code
        }
    }
    componentWillMount() {
        this.apiGetPartnerByCustomer()
    }
    render() {
        return (
            <View style={[comStyles.flexContainer]}>
                <TitleBar leftView={this.getBackView()} titleView={'客户详情'} />
                {this.RenderView()}
            </View>
        )
    }
    RenderView = () => {
        return (
            <View style={[comStyles.mainWidthPadding, comStyles.flexContainer]}>
                {ClientInfo(this.state.ClientInfoData)}
                {this.MainView()}
            </View>
        )
    }
    MainView = () => {
        return (
            <View style={[comStyles.flexContainer, detailStyle.BottomCard]}>
                <ComponentTapMenus index={this.state.currentIndex} handleMenue={this.switchTap} />
                {
                    this.state.currentIndex === 0 ?
                        <MultiView status={this.state.loadingStatus} renderContentView={this.RelateCopartnerView} /> :
                        <PageProductList customerCode={this.state.customerCode} data={this.props.navigation.state.params.item} navGetMore={this.navGetMore} />
                }
            </View>
        )
    }
    RelateCopartnerView = () => {
        return (
            <View style={[comStyles.flexContainer, detailStyle.copertnerBox]}>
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
            <View style={detailStyle.clientItemBox}>
                <PageCopartnerItem data={item} index={index} handleBind={this.handleBind}></PageCopartnerItem>
            </View>
        )
    }
    // apis
    apiGetPartnerByCustomer = () => {
        getPartnerByCustomer(this.state.getCostumerData, this.getCustomerSuccess, this.getCustomerError)
    }
    getCustomerSuccess = (status, resultCode, message, data) => {
        console.log(data)
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false
        })
        if (!data) {
            Toast.show('请稍后再试!', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
        } else {

            if (data.list.length > 0) {
                let tempClientList = this.state.isHandleRefresh ? data.list: [...this.state.clientListData, ...data.list]
                this.setState({
                    clientListData: tempClientList,
                    isHandleRefresh: false
                })
            } else {
                if (this.state.getCostumerData.pageIndex > 1) {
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
    getCustomerError = (status, resultCode, message, data) => {
        this.setState({
            isSuccessAllData: true,
            isRefreshing: false,
            loadingStatus: 'content'
        })
    }
    // __________绑定客户____________
    apiUpdateBindCustomerRelation = (partnerCode) => {
        const params = {
            storeCode: api.d.user ? api.d.user.merchantCode : "",
            partnerCode: partnerCode,
            customerCode: this.state.customerCode
        }
        updateBindCustomerRelation(params, this.updateBindSuccess, this.updateBindError)
    }
    updateBindSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
        })
        this.apiGetPartnerByCustomer()
    }
    updateBindError = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content'
        })
    }
    // ----------解除绑定-------------
    apiDelCustomerRelation = (partnerCode) => {
        const params = {
            storeCode: api.d.user ? api.d.user.merchantCode : "",
            partnerCode: partnerCode,
            customerCode: this.state.customerCode
        }
        delCustomerRelation(params, this.delBindSuccess, this.delBindError)
    }
    delBindSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
        })
        this.apiGetPartnerByCustomer()
    }
    delBindError = (status, resultCode, message, data) => {
        console.log(resultCode)
        console.log(message)
        this.apiGetPartnerByCustomer()
        this.setState({
            loadingStatus: 'content'
        })
    }
    // data active
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        let tempIndex = this.state.getCostumerData.pageIndex * 1 + 1
        let tempData = Object.assign({}, this.state.getCostumerData, {
            pageIndex: 1,
            pageLimit: 10
        })
        this.setState({
            getCostumerData: tempData,
            isHandleRefresh: true,
            isRefreshing: true,
        }, () => {
            this.apiGetPartnerByCustomer()
        })
    }
    getMoreClientList = () => {
        let tempIndex = this.state.getCostumerData.pageIndex * 1 + 1
        let tempData = Object.assign({}, this.state.getCostumerData, {
            pageIndex: tempIndex
        })
        this.setState({
            getCostumerData: tempData
        }, () => {
            this.apiGetPartnerByCustomer()
        })
    }
    handleBind = ({ isBind, code, index }) => {
        let tempData = Object.assign({}, this.state.getCostumerData, {
            pageIndex: 1
        })
        this.setState({
            getCostumerData: tempData,
            clientListData: [],
            loadingStatus: 'loading',
            currentClientIndex: index
        }, () => {
            if (isBind === 1) {
                this.apiDelCustomerRelation(code)
            }
            if (isBind === 0) {
                this.apiUpdateBindCustomerRelation(code)
            }
        })

    }
    switchTap = (e) => {
        this.setState({
            currentIndex: e
        })
    }
    // routers
    navGetMore = (goodsInfo) => {
        let routers = Object.assign({}, goodsInfo, {
            customerCode: this.state.customerCode
        })
        this.props.navigation.navigate('GoodsByClient', routers)
    }

}
