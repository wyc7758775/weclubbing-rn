import React, { Component } from 'react'
import { View, Text, Dimensions, StyleSheet, Image, TouchableOpacity } from 'react-native'
// 1.components
import NavView from '../../core/NavView'
import TitleBar from '../../component/TitleBar'
const { height, width } = Dimensions.get('window')
import { getProductByCustomerMore, updateBindCustomerRelation, delCustomerRelation } from "../../core/api/CompanyClientManage/index"
// 2.contants
import Display from '../../core/Display'
import api from "../../core/api";
import util from "../../core/util"




import PageClientFlatList from '../components/PageClientFlatList'


export default class CopartnerListByMore extends NavView {
    constructor(props) {
        super(props)
        const { orderAmount, title, partners, orderCount, url, code, customerCode } = props.navigation.state.params
        this.state = {
            getCopertnerListData: {
                storeCode: api.d.user ? api.d.user.merchantCode : "",
                customerCode: customerCode,
                eventCode: code,
                pageIndex: 1,
                pageLimit: 1000
            },
            partners: partners,
            loadingStatus: 'loading',
            isSuccessAllData: false,
            isRefreshing: true,
            isShowEmpty: false
        }
    }
    componentWillMount() {
        console.log(this.props.navigation.state.params)
        this.apiGetProductList()
    }
    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'关联商品'} />
                {this.goodItemView()}
                {
                    this.copartnerListView()
                }
            </View>
        )
    }
    goodItemView = () => {
        const { orderAmount, title, orderCount, url, code } = this.props.navigation.state.params
        let uri = url ? JSON.parse(url).illustration[0] : ''

        return (
            <View style={styles.goodItemCard}>
                <View style={[styles.flexRow, styles.goodItemBox]}>
                    <View style={[styles.flexRow, styles.profileBox]}>
                        <Image
                            style={styles.productImgBox}
                            resizeMode={'cover'}
                            source={api.toSource(uri)}></Image>
                        <Text style={[styles.nameFont, styles.profileBox]}>
                            {title}
                        </Text>
                    </View>
                    <View style={[styles.flexRow, styles.billBox]}>
                        <View style={[styles.flexRow, styles.tagFontBox, styles.orderFontBox]}>
                            <Text>{orderCount}</Text>
                            <Text style={[styles.orderFont, styles.tagFont]}>订单</Text>
                        </View>
                        <View style={[styles.flexRow, styles.tagFontBox, styles.amountFontBox]}>
                            <Text>¥{util.fen2yuan(orderAmount)}</Text>
                            <Text style={[styles.amountFont, styles.tagFont]}>金额</Text>
                        </View>
                    </View>
                </View>
            </View>
        )
    }
    copartnerListView = () => {
        return (
            <View style={[styles.copartnerCard, styles.container]}>
                <PageClientFlatList
                    style={styles.copartnerBox}
                    data={this.state.partners}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.PartnersView}
                    clientOnRefresh={this.clientOnRefresh}
                    isShowEmpty={this.state.isShowEmpty}
                    getMoreClientList={this.getMoreClientList} />
            </View>

        )
    }
    PartnersView = (item, index) => {
        const { headimg, isBind, createdTime, orderCount, nickname, code } = item
        return (
            <View style={[styles.flexRow, styles.partnerItemCard]} key={index}>
                <View style={[styles.flexRow, styles.partnerItemBox]}>
                    <View style={[styles.flexRow]}>
                        <Image
                            style={styles.copartnerHeadImg}
                            resizeMode={'cover'}
                            source={{ uri: headimg }}></Image>
                    </View>
                    <View style={[{ marginLeft: Display.w1(8) }]}>
                        <View style={[styles.partnersOrderBox, styles.flexRow]}>
                            <Text style={styles.nicknameFont}>{nickname}</Text>
                            <View style={[styles.flexRow]}>
                                <Text>
                                    {orderCount}
                                </Text>
                                <Text style={styles.orderNumBox}> 订单 </Text>
                            </View>
                        </View>
                        <Text style={[styles.optionFont]}>关联时间：{util.timeChangeDateNoTicket(createdTime)}</Text>
                    </View>
                </View>
                <View>
                    {
                        isBind === 0 ?
                            <TouchableOpacity onPress={() => {
                                this.handleBind({ isBind: 0, code: code })
                            }}
                                style={[styles.btnBox, styles.activeBtnBox]}>
                                <Text style={[styles.btnBoxFont, { color: '#5FA4E9' }]}>绑定</Text>
                            </TouchableOpacity> :
                            <TouchableOpacity onPress={() => {
                                this.handleBind({ isBind: 1, code: code })
                            }}
                                style={[styles.btnBox, styles.defaultBntBox]}>
                                <Text style={[styles.btnBoxFont, { color: '#EEEEEE' }]} >解除绑定</Text>
                            </TouchableOpacity>
                    }
                </View>
            </View>
        )
    }
    // apis
    apiGetProductList = () => {
        console.log(this.state.getCopertnerListData)
        getProductByCustomerMore(this.state.getCopertnerListData, this.getListSuccess, this.getListError)
    }
    getListSuccess = (status, resultCode, message, data) => {
        console.log('关联商品列表：', data)
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isSuccessAllData: true
        })
        if (data) {
            if (data.list.length > 0) {
                let tempData = [...this.state.partners, ...data.list]
                this.setState({
                    partners: tempData
                })
            } else {
                if (this.state.getCopertnerListData.pageIndex > 1) {
                    this.setState({
                        isSuccessAllData: true
                    })
                } else {
                    this.setState({
                        isShowEmpty: true
                    })
                }
            }
        } else {
            this.setState({
                isShowEmpty: true
            })
        }

    }
    getListError = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isSuccessAllData: true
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
        console.log(data)
        this.setState({
            loadingStatus: 'content'
        })
        this.apiGetProductList()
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
            loadingStatus: 'content'
        })
        this.apiGetProductList()
    }
    delBindError = (status, resultCode, message, data) => {
        this.apiGetProductList()
        this.setState({
            loadingStatus: 'content'
        })
    }
    // data active
    clientOnRefresh = () => {
        let tempData = Object.assign({}, this.state.getCopertnerListData, {
            pageIndex: 1,
            pageLimit: 10
        })
        this.setState({
            getCopertnerListData: tempData,
            partners: []
        }, () => {
            this.apiGetProductList()
        })
    }
    getMoreClientList = () => {
        let tempIndex = this.state.getCopertnerListData.pageIndex * 1 + 1
        let tempData = Object.assign({}, this.state.getCopertnerListData, {
            pageIndex: tempIndex
        })
        this.setState({
            getCopertnerListData: tempData
        }, () => {
            this.apiGetProductList()
        })
    }
    handleBind = ({ isBind, code }) => {
        let tempData = Object.assign({}, this.state.getCostumerData, {
            pageIndex: 1
        })
        this.setState({
            getCostumerData: tempData,
            clientListData: [],
            loadingStatus: 'loading',
        }, () => {
            if (isBind === 1) {
                this.apiDelCustomerRelation(code)
            } else {
                this.apiUpdateBindCustomerRelation(code)
            }
        })
    }
}
const subColor = '#A0A0A0'
const styles = StyleSheet.create({
    partnerItemCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Display.w1(10),
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16)
    },
    copartnerCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderRadius: Display.w1(15),
        backgroundColor: 'white',
        marginBottom: Display.w1(10),
        marginLeft: Display.w1(16),
        marginRight: Display.w1(16)
    },
    copartnerBox: {
        width: Display.w1(343),
        backgroundColor: 'white'
    },
    goodItemCard: {
        marginBottom: Display.w1(10),
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: Display.w1(10)
    },
    goodItemBox: {
        padding: Display.w1(16),
        width: Display.w1(343),
        backgroundColor: 'white',
        borderRadius: Display.w1(15)
    },
    container: {
        flex: 1,
    },
    flexRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    paddingWork: {
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16),
        paddingTop: Display.w1(8),
        paddingBottom: Display.w1(8)
    },
    optionFont: {
        color: subColor,
        fontSize: 12,
        marginTop: Display.w1(8)
    },
    nameFont: {
        fontSize: 16,
        marginLeft: Display.w1(5)
    },
    productImgBox: {
        width: Display.w1(48),
        height: Display.w1(48),
        borderRadius: Display.w1(8)
    },
    copartnerHeadImg: {
        width: Display.w1(40),
        height: Display.w1(40),
        borderRadius: Display.w1(20)
    },
    profileBox: {
        lineHeight: Display.w1(48)
    },
    orderFont: {
        backgroundColor: '#5FA4E9'
    },
    amountFont: {
        backgroundColor: '#F9BA2C',
    },
    tagFont: {
        fontSize: 12,
        color: 'white',
        padding: Display.w1(2),
        marginLeft: Display.w1(8),
        borderRadius: Display.w1(6)
    },
    tagFontBox: {
        height: Display.w1(16)
    },
    orderFontBox: {
        paddingRight: Display.w1(13),
        borderRightWidth: Display.w1(1),
        borderStyle: 'solid',
        borderRightColor: '#EEEEEE'
    },
    amountFontBox: {
        paddingLeft: Display.w1(13)
    },
    partnersBox: {
        paddingTop: Display.w1(16),
        paddingBottom: Display.w1(16),
        borderBottomWidth: Display.w1(1),
        borderBottomColor: '#eeeeee',
        borderStyle: 'solid'
    },
    btnBox: {
        width: Display.w1(68),
        height: Display.w1(26),
        borderRadius: Display.w1(13),
        borderStyle: 'solid',
        borderWidth: Display.w1(1),

    },
    defaultBntBox: {
        borderColor: '#EEEEEE',

    },
    activeBtnBox: {
        borderColor: '#5FA4E9',
    },
    btnBoxFont: {
        textAlign: 'center',
        lineHeight: Display.w1(26)
    },
    nicknameFont: {
        fontSize: 12,
        color: '#37424D'
    },
    partnersOrderBox: {
        marginBottom: Display.w1(1)
    },
    orderNumBox: {
        fontSize: 10,
        color: '#5FA4E9',
        marginLeft: Display.w1(2),
        borderWidth: 1,
        borderColor: '#5FA4E9',
        borderStyle: 'solid'
    },
    getMoreBox: {
        height: Display.w1(40)
    },
    getMoreFont: {
        color: subColor,
        fontSize: 12,
        lineHeight: Display.w1(40)
    }
})