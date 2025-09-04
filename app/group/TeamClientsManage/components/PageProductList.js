import React, { Component } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native'
// 1.components
import PageClientFlatList from '../../components/PageClientFlatList'
import { getProductByCustomer, updateBindCustomerRelation, delCustomerRelation } from "../../../core/api/CompanyClientManage/index"

// 2.tools
import Display from '../../../core/Display'
import api from "../../../core/api";
import MultiView from "../../../component/multiview"
import util from "../../../core/util"




export default class CopartnerListByMore extends Component {
    constructor(props) {
        super(props)
        const { code } = props.data
        this.state = {
            clientListData: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isShowEmpty: false,
            getProductListData: {
                storeCode: api.d.user ? api.d.user.merchantCode : "",
                customerCode: code,
                pageIndex: 1,
                pageLimit: 10
            },
            isClosePorterCart: false,
            loadingStatus: 'loading',
            customerCode: props.customerCode
        }
    }
    componentWillMount() {
        this.apiGetProductList()
    }
    render() {
        return (
            <View style={[styles.container]}>
                {this.RenderView()}
            </View>
        )
    }
    RenderView = () => {
        return (
            <View style={[styles.container]}>
                {this.OperantsView()}
                {/* {this.listView()} */}
                <MultiView status={this.state.loadingStatus} renderContentView={this.listView} />
            </View>
        )
    }
    OperantsView = () => {
        return (
            <View style={[styles.paddingWork, styles.flexRow]}>
                <View>
                    <Text style={styles.optionFont}>
                        关联合伙人记录
                    </Text>
                </View>
                <TouchableOpacity onPress={() => this.handleCloseBox()} style={styles.flexRow}>
                    <Text style={styles.optionFont}>
                        {
                            this.state.isClosePorterCart ?
                                '展开全部商品' :
                                '合上全部商品'
                        }
                    </Text>
                    {
                        this.state.isClosePorterCart ?
                            <Image style={styles.imgBox} source={require('../../../img/ground/orderBottom.png')}></Image> :
                            <Image style={styles.imgBox} source={require('../../../img/ground/orderUp.png')}></Image>
                    }

                </TouchableOpacity>
            </View>
        )
    }
    listView = () => {
        return (
            <View style={[styles.container, styles.paddingWork]}>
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
        const { orderAmount, title, partners, orderCount, url, code } = item
        let uri = url ? JSON.parse(url).illustration[0] : ''
        return (
            <View style={[styles.container, { marginBottom: Display.w1(16) }]}>
                <View style={[styles.flexRow]}>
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
                            <Text>{util.fen2yuan(orderCount)}</Text>
                            <Text style={[styles.orderFont, styles.tagFont]}>订单</Text>
                        </View>
                        <View style={[styles.flexRow, styles.tagFontBox, styles.amountFontBox]}>
                            <Text>¥{util.fen2yuan(orderAmount)}</Text>
                            <Text style={[styles.amountFont, styles.tagFont]}>金额</Text>
                        </View>
                    </View>
                </View>
                <View style={[styles.container, styles.partnersBox, { display: this.state.isClosePorterCart ? 'none' : 'flex' }]} >
                    {
                        partners.map((item, index) => {
                            return this.PartnersView(item, index)
                        })
                    }
                    {
                        partners.length !== 0 ?
                            <TouchableOpacity style={styles.getMoreBox} onPress={() => this.props.navGetMore(item)}>
                                <Text style={styles.getMoreFont}>
                                    查看更多
                            </Text>
                            </TouchableOpacity> :
                            null
                    }

                </View>
            </View>
        )
    }

    PartnersView = (item, index) => {
        const { headimg, isBind, createdTime, orderCount, nickname, code } = item
        return (
            <View style={[styles.flexRow]} key={index}>
                <View style={[styles.flexRow]}>
                    <View style={[styles.flexRow, styles.copartnerHeadImgBox]}>
                        <Image
                            style={styles.copartnerHeadImg}
                            resizeMode={'cover'}
                            source={api.toSource(headimg)}></Image>
                    </View>
                    <View style={[{ marginLeft: Display.w1(8) }]}>
                        <View style={[styles.partnersOrderBox, styles.flexRow]}>
                            <Text style={styles.nicknameFont}>{nickname}</Text>
                            <Text style={styles.orderNumBox}>{orderCount} 订单 </Text>
                        </View>
                        <Text style={[styles.optionFont]}>关联时间：{util.timeChangeDateNoTicket(createdTime)}</Text>
                    </View>
                </View>
                <View>
                    {
                        isBind === 0 ?
                            <TouchableOpacity  onPress={() => {
                                this.handleBind({ isBind: 0, code: code })
                            }} style={[styles.btnBox, styles.activeBtnBox]}>
                                <Text style={[styles.btnBoxFont, { color: '#5FA4E9' }]}>绑定</Text>
                            </TouchableOpacity> :
                            <TouchableOpacity onPress={() => {
                                this.handleBind({ isBind: 1, code: code })
                            }} style={[styles.btnBox, styles.defaultBntBox]}>
                                <Text style={[styles.btnBoxFont, { color: '#EEEEEE' }]} >解除绑定</Text>
                            </TouchableOpacity>
                    }
                </View>
            </View>
        )
    }
    // apis
    apiGetProductList = () => {
        console.log(this.state.getProductListData)
        getProductByCustomer(this.state.getProductListData, this.getListSuccess, this.getListError)
    }
    getListSuccess = (status, resultCode, message, data) => {
        console.log('商品列表:', data)
        // let temArr = [
        //     {
        //         "orderAmount": 10,
        //         "code": "2035925904705107122",
        //         "partners": [
        //             {
        //                 "code":  "4M99FX5749",
        //                 "headimg":  "http://weclubbing.oss-cn-shenzhen.aliyuncs.com/upload/auth/user/headimg/2019/06/05/21/04/31/117_HUuwvn.jpeg",
        //                 "isBind":  0,
        //                 "nickname":  "Andry",
        //                 "orderCount":  0,
        //                 "createdTime":  1589192099000,
        //                 "shareUserId":  117
        //             },
        //         ],
        //         "orderCount": 1,
        //         "beginTime": 1554282421000,
        //         "title": "蛋挞",
        //         "url": '{"illustration":["https://oss.vicpalm.com/upload/merchant/event/2020/05/14/15/25/25/19831_9BEg9W.jpg"],"longPicture":["https://oss.vicpalm.com/upload/merchant/event/2020/05/14/15/25/33/19831_AiAMUp.jpg","https://oss.vicpalm.com/upload/merchant/event/2020/05/14/15/25/34/19831_s4mMiB.jpg","https://oss.vicpalm.com/upload/merchant/event/2020/05/14/15/25/35/19831_hbRV2W.jpg","https://oss.vicpalm.com/upload/merchant/event/2020/05/14/15/25/37/19831_W84XXo.jpg"]}'
        //     },
        // ]
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false
            // clientListData: temArr
        })
        // return
        if (data) {
            if (data.list.length > 0) {
                let tempData = [...this.state.clientListData, ...data.list]
                this.setState({
                    clientListData: tempData
                })
            } else {
                if (this.state.getProductListData.pageIndex > 1) {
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
        let tempData = Object.assign({}, this.state.getProductListData, {
            pageIndex: 1,
            pageLimit: 10
        })
        this.setState({
            getProductListData: tempData,
            clientListData: []
        }, () => {
            this.apiGetProductList()
        })
    }
    getMoreClientList = () => {
        let tempIndex = this.state.getProductListData.pageIndex * 1 + 1
        let tempData = Object.assign({}, this.state.getProductListData, {
            pageIndex: tempIndex
        })
        this.setState({
            getProductListData: tempData
        }, () => {
            this.apiGetProductList()
        })
    }
    handleCloseBox = () => {
        this.setState({
            isClosePorterCart: !this.state.isClosePorterCart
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
    container: {
        flex: 1,
        backgroundColor: 'white'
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
        fontSize: 12
    },
    imgBox: {
        width: Display.w1(12),
        height: Display.w1(12)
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
    copartnerHeadImgBox: {
        width: Display.w1(24),
        height: Display.w1(24),
        borderRadius: Display.w1(8),
        backgroundColor: 'rgba(200, 200, 200, 0.2)'
    },
    copartnerHeadImg: {
        width: Display.w1(24),
        height: Display.w1(24),
        borderRadius: Display.w1(8)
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
        marginLeft: Display.w1(10),
        borderWidth: Display.w1(1),
        borderColor: '#5FA4E9',
        padding: Display.w1(2),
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