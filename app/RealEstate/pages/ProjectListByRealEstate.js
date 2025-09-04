import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, DeviceEventEmitter, Image
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../component/TextView"
import {comStyle, defaultFontColor, subFontColor} from "../styles/comStyle"
import Display from "../../core/Display"
import PageClientFlatList from "../../group/components/PageClientFlatList"
import { ProjectList } from "../assets/contant"
import NavView from "../../core/NavView";
import TitleBar from "../../component/TitleBar";
import MerchantTypePermission from '../../core/util/MerchantTypePermission'
import ButtonSupplyOfGood from "../renders/ButtonSupplyOfGood";
import {fillerProjectArray, numberToTenThousand} from "../assets/util"
import api from '../../core/api'
import util from '../../core/util'
import {eventStorePage, getProjectList} from "../../core/api/RealEstate";

export default class ProjectListPage extends NavView {
    constructor(props) {
        super(props)
        const { code, isChannel } = props.navigation.state.params
        this.state = {
            projectList: [],
            isRefreshing: true,
            isShowEmpty: false,
            isSuccessAllData: false,
            isHandleRefresh: false,
            pageIndex: 1,
            pageLimit: 10,
            storeCode:  code,
            isChannel
        }
    }
    componentDidMount () {
        this.apiGetProjectList()
    }


    render() {
        return (
            <View style={comStyle.container}>
                <TitleBar leftView={this.getBackView()} titleView={'更多项目'}/>
                { this.renderView() }
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={comStyle.container}>
                <PageClientFlatList
                    data={this.state.projectList}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.projectItemView}
                    clientOnRefresh={this.clientOnRefresh}
                    getMoreClientList={this.getMoreClientList}
                    isShowEmpty={this.state.isShowEmpty}
                    ListHeaderComponent={this.ListHeaderComponent()}
                />
            </View>
        )
    }
    ListHeaderComponent = () => {
        return (
            <View style={styles.itemBox}>
                {
                    this.state.isChannel ? <ButtonSupplyOfGood navRouter={this.navProductList}/>: null
                }
            </View>
        )
    }

    isNavSupplyAble = () => {
        return true
        const { merchantInfo } = this.state
        console.log('出错的地方：', merchantInfo)
        if (!merchantInfo.merchant) return
        let status =  merchantInfo && (MerchantTypePermission.isMerchantStatusAble(merchantInfo.merchant.merchantTypeStatus) && MerchantTypePermission.isMerchantStatusAble(api.d.user.merchantTypeStatus))
        return status
    }

    isCurrentMerchantType = () => {
        return true
        const { merchantInfo } = this.state
        if (!merchantInfo.merchant) return
        let status =  MerchantTypePermission.isCurrentMerchantType(merchantInfo.merchant.merchantType)
        return status
    }

    projectItemView = (item, index) => {
        let { name, address = '良庆 五象大道', area = '117-147㎡', minProPrice = 18000, url, estateStatus } = item
        return (
            <TouchableOpacity onPress={() => this.navProjectDetail(item)} style={styles.itemBox}>
                <View style={[styles.itemCard, comStyle.flexRow, comStyle.card]} key={index}>
                    <Image style={styles.mainImgBox} source={api.toSource(url)}></Image>
                    <View>
                        <View style={[comStyle.flexRow]}>
                            <View style={[styles.statusBox]}>
                                <TextView style={[styles.statusFont]}>
                                    { estateStatus }
                                </TextView>
                            </View>
                            <TextView style={styles.nameBox}>
                                { name }
                            </TextView>
                        </View>
                        <View style={[comStyle.flexRow, styles.middleBox]}>
                            <TextView style={[styles.subFont]}>
                                { address }
                            </TextView>
                        </View>
                        <TextView style={[styles.subFont, styles.areaFont]}>
                            建筑面积 { area } ㎡
                        </TextView>
                        <View style={[comStyle.flexRow]}>
                            <TextView style={styles.priceValueFont}>
                                {  minProPrice? numberToTenThousand(minProPrice): '价格面议' }
                            </TextView>
                            {
                                minProPrice?
                                    <TextView style={styles.priceValueSub}>
                                        起
                                    </TextView>: null
                            }
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }
    // apis
    apiGetProjectList = () => {
        let { pageIndex, pageLimit, storeCode, isHandleRefresh } = this.state
        let params = {
            pageIndex: pageIndex,
            pageLimit: pageLimit,
            storeCode: storeCode
        }
        getProjectList(params, (status, resultCode, message, data) => {
            this.setState({
                isRefreshing: false
            })
            if (data && data.list) {
                let flitterData = fillerProjectArray(data.list)
                if (flitterData.content.length > 0) {
                    let tempArr = isHandleRefresh? flitterData.content: [...this.state.projectList, ...flitterData.content]
                    this.setState({
                        projectList: tempArr,
                        isRefreshing: false
                    })
                } else {
                    if (this.state.pageIndex > 1) {
                        this.setState({
                            isSuccessAllData: true,
                            isHandleRefresh: false
                        })
                    } else {
                        this.setState({
                            isShowEmpty: true
                        })
                    }
                }

            }
        },  (status, resultCode, message, data) => {
            Toast.show("获取分类列表失败！", {
                duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM
            })
            this.setState({
                isHandleRefresh: false,
                isSuccessAllData: true,
                isRefreshing: false,
            })
        })
    }
    // data active
    getMoreClientList = () => {
        if (this.state.isRefreshing) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isHandleRefresh: false
        }, () => {
            this.apiGetProjectList()
        })
    }
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true
        }, () => {
            this.apiGetProjectList()
        })
    }

    // routers
    navProductList = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductListByRealEstate', options: {code:   this.state.storeCode}})
    }
    navProjectDetail = (item) => {
        const { typeCode, eventCode } = item
        let options = {
            eventCode: eventCode,
            typeCode: typeCode
        }
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'RealEstateGoodDetail', options: options})
    }
}

const styles = StyleSheet.create({
    nameBox: {
        width: Display.w1(224)
    },
    itemBox: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Display.w1(10),
    },
    itemCard: {
        padding: Display.w1(10),
        backgroundColor: 'white',
        width: Display.w1(240)
    },
    mainImgBox: {
        width: Display.w1(50),
        height: Display.w1(50),
        marginRight: Display.w1(10),
        borderRadius: Display.w1(8),
        overflow: 'hidden'
    },
    subFont: {
        color: subFontColor,
        fontSize: 12
    },
    middleBox: {
        marginTop: Display.w1(5),
        marginBottom: Display.w1(5),
        width: Display.w1(240),
    },
    areaFont: {
        // marginLeft: Display.w1(8)
    },
    priceValueFont: {
        fontSize: 16,
        color: '#FF3B30'
    },
    priceValueSub: {
        fontSize: 10,
        color: defaultFontColor,
        marginTop: Display.w1(4)
    },
    statusBox: {
        borderRadius: Display.w1(20),
        paddingHorizontal: Display.w1(5),
        paddingVertical: Display.w1(2),
        backgroundColor: 'rgba(250, 250, 250, 0.8)',
        width: 45
    },
    statusFont: {
        fontSize: 10,
        color: 'red',
        textAlign: 'center'
    }
})
