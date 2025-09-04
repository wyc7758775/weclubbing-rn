import React, { Component } from "react"
import { Text, View, StyleSheet, TouchableOpacity, Alert, FlatList, Image, RefreshControl, Dimensions } from "react-native"
import Display from "../../../core/Display"
// 1. components
import OrderItem from './orderGoodItem'
import RelateGoodItem from "./relateGoodItem"
import NomalEmpty from "../../../empty/NomalEmpty"
import Toast from "react-native-root-toast"
import TextView from '../../../component/TextView'

// 2. tools
import PropTypes from 'prop-types'

// 3.contact
const ITEM_HEIGHT = Display.w1(134)
const { height, width } = Dimensions.get('window')
import api from "../../../core/api"
import { getGoodsByPartner, getOrdersByPartner } from "../../../core/api/TeamManage/index"
import util from "../../../core/util";


const Title = () => {
    return (
        <View>
            <TextView style={styles.mainFont}>
                TA的销售列表
            </TextView>
        </View>
    )
}

export class TapMenus extends Component {
    constructor(props) {
        super(props)

        this.state = {
            currentIndex: props.index,
            switchTap: props.getSwitchTap
        }
    }
    componentWillReceiveProps(nextProps) {
        this.setState({
            currentIndex: nextProps.index
        })
    }
    render() {
        return (
            <View style={styles.menusBox}>
                <TouchableOpacity onPress={() => this.state.switchTap(0)}>
                    <View style={[styles.menuItem]}>
                        <View style={styles.menuFontBox}>
                            <TextView style={[styles.menuFont, this.state.currentIndex === 0 ? styles.menuFontActive : {}]}>
                                关联商品
                            </TextView>
                        </View>

                        <View style={this.state.currentIndex === 0 ? styles.activeLine : {}}></View>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => this.state.switchTap(1)}>
                    <View style={[styles.menuItem]}>
                        <View style={styles.menuFontBox}>
                            <TextView style={[styles.menuFont, this.state.currentIndex === 1 ? styles.menuFontActive : {}]}>
                                销售订单
                            </TextView>
                        </View>

                        <View style={this.state.currentIndex === 1 ? styles.activeLine : {}}></View>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
}
class RelateGood extends Component {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        data: []
    }
    props: {
        status: PropTypes.string,
        data: PropTypes.array
    }

    render() {
        // let tempData = [... this.props.data, ... this.props.data, ... this.props.data]
        return (
            <View style={styles.listCard}>
                {
                    this.props.data.map((item, index) => {
                        return this.relateGoodItemView(item, index)
                    })
                }
                {
                    this.props.status === 'show' && this.props.data.length > 0 ? this.checkMore(this.props) : null
                }
                {
                    this.props.data.length === 0 ?
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                }
            </View>
        )
    }
    relateGoodItemView = (item, index) => {
        return (
            <View style={{ marginRight: Display.w1(10) }} key={index}>
                <RelateGoodItem data={item} isBackground={false} key={index} />
            </View>
        )
    }
    checkMore = () => {
        return (
            <View style={styles.getMoreBox}>
                <TouchableOpacity onPress={() => this.props.navMore(0)}>
                    <TextView style={styles.getMoreText}>
                        查看更多
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }
}
class SellOderGood extends Component {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        data: [],
        ordered: 0,
        ordering: 0,
        switchStatus: 'ed'
    }
    props: {
        navMore: PropTypes.fun,
        status: PropTypes.string,
        data: PropTypes.array,
        ordered: PropTypes.number,
        ordering: PropTypes.number,
        switchStatus: PropTypes.string
    }
    render() {
        return (
            <View >
                <View style={[styles.statusBox]}>
                    <TouchableOpacity onPress={() => this.props.switchIngOrderlies('ing')}>
                        <View style={[styles.statusTag]}>
                            <TextView style={[styles.statusTagFont, this.props.switchStatus === 'ing' ? styles.statusTagFont_ing : styles.statusTagFont_ed]}>进行中</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.props.switchIngOrderlies('ed')}>
                        <View style={[styles.statusTag]}>
                            <TextView style={[styles.statusTagFont, this.props.switchStatus === 'ed' ? styles.statusTagFont_ing : styles.statusTagFont_ed]}>已完成</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <View style={[styles.orderList]}>
                    <View style={[styles.orderTitle]}>
                        <TextView style={[styles.orderName, styles.orderNameFont, { textAlign: 'left' }]}>商品名称</TextView>
                        <TextView style={[styles.orderPrice, styles.orderNameFont]}>价格</TextView>
                        <TextView style={[styles.orderNumber, styles.orderNameFont]}>数量</TextView>
                        <TextView style={[styles.orderPercent, styles.orderNameFont]}>提成</TextView>
                    </View>
                    <View style={[styles.orderContent]}>
                        {
                            this.props.data.map((item, index) => {
                                return (
                                    <OrderItem data={item} key={index}></OrderItem>
                                )
                            })
                        }
                    </View>
                    {
                        this.props.status === 'show' && this.props.data.length > 3 ? this.checkMore(this.props) : null
                    }
                    {
                        this.props.data.length === 0 ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                    }
                </View>
            </View>
        );
    }
    checkMore = () => {
        return (
            <View style={styles.getMoreBox}>
                <TouchableOpacity onPress={() => this.props.navMore(1)}>
                    <TextView style={styles.getMoreText}>
                        查看更多
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }
}
// 关联商品UI
class RelateGoodFlatList extends Component {
    constructor(props) {
        super(props)
        const dataArr = props.data
        this.state = {
            isAllLoading: false,
            isRefreshing: false,
            data: dataArr
        }
    }

    render() {
        return (
            <View style={{ height: height - Display.w1(100), backgroundColor: '#F6F6F6' }}>
                <FlatList
                    data={this.state.data}
                    renderItem={({ item, index }) =>
                        <View style={[styles.RelateGoodList, styles.marginBottom]}>
                            <RelateGoodItem data={item} isBackground={true} key={index} />
                        </View>
                    }
                    removeClippedSubviews={true}
                    onEndReachedThreshold={0.3}
                    onEndReached={this.getMoreClientList.bind(this)}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this.clientOnRefresh.bind(this)}
                        />
                    }
                    ListFooterComponent={this.moreClientView.bind(this)}
                    getItemLayout={(data, index) => (
                        { length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index }
                    )}
                />
            </View>
        )
    }
    moreClientView = () => {
        return (
            <View>
                {
                    this.state.data.length === 0 ? null :
                        <Text style={{ textAlign: 'center', margin: Display.w1(16) }}>
                            {
                                this.state.isAllLoading ? '没有更多数据咯...' : '正在加载...'
                            }
                        </Text>
                }

            </View>
        )
    }
    // data active
    clientOnRefresh = () => { }
    getMoreClientList = () => { }
}

export class SellList extends Component {
    constructor(props) {
        super(props)
        const { userCode } = props.data
        this.switchTap = this.switchTap.bind(this)
        this.state = {
            currentIndex: 0,
            GetGoodsData: {
                storeCode: api.d.user ? api.d.user.merchantCode : "",
                userCode: userCode,
                pageIndex: 1,
                pageLimit: 4
            },
            GetOrdersData: {
                storeCode: api.d.user ? api.d.user.merchantCode : "",
                userCode: userCode,
                // storeCode: '664926445753101596',
                // userCode: 'I5QE282E7Y',
                beginDate: null,
                endDate: null,
                isFinish: '1',
                pageIndex: 1,
                pageLimit: 4
            },
            GoodsList: [],
            OrderList: [],
            ordered: 0,
            ordering: 0,
            switchStatus: 'ed',
        }
    }

    static defaultProps = {
        status: 'show' // more：又分页 show:只是展示4个数据不可查看
    }

    props: {
        navMore: PropTypes.fun,
        status: PropTypes.string
    }
    componentWillMount() {
        this.apiGetGoodsByPartner()
        this.apiGetOrdersByPartner()
        // let tempData = Object.assign({}, this.state.GetOrdersData, {
        //     isFinish: '0'
        // })
        // this.setState({
        //     GetOrdersData: tempData
        // }, () => {
        //     this.apiGetOrdersByPartner()
        // })

    }
    render() {
        return (
            <View style={styles.wrap}>
                {
                    this.props.status === 'show' ? <Title></Title> : null
                }
                {this.renderView()}
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={styles.sellListCard}>
                <View>
                    <TapMenus index={this.state.currentIndex} getSwitchTap={this.switchTap}></TapMenus>
                </View>
                <View>
                    {
                        this.state.currentIndex === 0 ?
                            this.props.status === 'show' ? <RelateGood data={this.state.GoodsList} status={this.props.status} navMore={this.props.navMore} /> :
                                <RelateGoodFlatList data={this.state.GoodsList}></RelateGoodFlatList>
                            :
                            this.props.status === 'show' ? <SellOderGood
                                status={this.props.status}
                                switchIngOrderlies={this.switchIngOrderlies}
                                ordered={this.state.ordered}
                                ordering={this.state.ordering}
                                data={this.state.OrderList}
                                switchStatus={this.state.switchStatus} navMore={this.props.navMore} /> : null
                    }
                </View>
            </View>
        )
    }
    // apis
    // ------获取商品订单--------
    apiGetGoodsByPartner = () => {
        console.log(this.state.GetGoodsData)
        getGoodsByPartner(this.state.GetGoodsData, this.GetGoodsSuccess, this.GetGoodsError)
    }
    GetGoodsSuccess = (status, resultCode, message, data) => {
        if (this.props.status === 'show') {
            this.setState({
                GoodsList: data.list
            })
        }
    }
    GetGoodsError = (status, resultCode, message, data) => {
        console.log(message)
    }
    // --------获取销售订单-------
    apiGetOrdersByPartner = () => {
        console.log(this.state.GetOrdersData)
        getOrdersByPartner(this.state.GetOrdersData, this.GetOrdersSuccess, this.GetOrdersError)
    }
    GetOrdersSuccess = (status, resultCode, message, data) => {
        console.log('销售订单列表：', data)
        if (data) {
            if (data.list.length > 0) {
                this.setState({
                    OrderList: data.list,
                    ordered: data.list.length,
                    ordering: data.list.length
                })
            }
        } else {
            Toast.show('请稍后再试!', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
        }
    }
    GetOrdersError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }
    // data active
    switchTap(e) {
        this.setState({
            currentIndex: e
        })
    }
    switchIngOrderlies = (e) => {
        let tempData = Object.assign({}, this.state.GetOrdersData, {
            isFinish: e === 'ing' ? '0' : '1',
            pageIndex: 1,
            pageLimit: 4,

        })
        if (e === 'ing') {
            this.setState({
                GetOrdersData: tempData,
                OrderList: [],
                switchStatus: e
            }, () => {
                this.apiGetOrdersByPartner()
            })
        } else {
            this.setState({
                GetOrdersData: tempData,
                OrderList: [],
                switchStatus: e
            }, () => {
                this.apiGetOrdersByPartner()
            })
        }
    }
}
export const styles = StyleSheet.create({
    wrap: {
        width: '100%'
    },
    mainFont: {
        fontSize: util.displayFontSizeLock(18),
        marginBottom: Display.w1(16)
    },
    sellListCard: {
        backgroundColor: 'white',
        borderRadius: Display.w1(12),
        flexDirection: 'column',
        justifyContent: 'center'
    },
    menusBox: {
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'space-around',
        height: Display.w1(48),
        borderBottomWidth: 1,
        borderStyle: 'solid',
        borderColor: '#eeeeee'
    },
    menuItem: {
        height: Display.w1(46),
        alignContent: 'center',
        justifyContent: 'center'
    },
    menuFontBox: {
        height: Display.w1(40),
        justifyContent: 'center',
        alignItems: 'center'
    },
    menuFont: {
        fontSize: util.displayFontSizeLock(16),
    },
    menuFontActive: {
        color: global_mainColor.mainColor
    },
    activeLine: {
        width: Display.w1(24),
        height: Display.w1(4),
        borderRadius: Display.w1(4),
        backgroundColor: global_mainColor.mainColor,
        marginLeft: Display.w1(16),
    },
    listCard: {
        paddingTop: Display.w1(20),
        paddingLeft: Display.w1(12),
        paddingRight: Display.w1(12),
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        // justifyContent: 'space-between'
    },
    getMoreBox: {
        fontSize: util.displayFontSizeLock(12),
        width: Display.w1(319),
        height: Display.w1(40),
        lineHeight: Display.w1(29),
        borderTopWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: '#f6f6f6'
    },
    getMoreText: {
        textAlign: 'center',
        height: Display.w1(29),
        lineHeight: Display.w1(29),
        paddingTop: Display.w1(5),
        color: "#37424d"
    },
    // 销售订单
    statusBox: {
        flexDirection: 'row',
        alignContent: 'center',
    },
    statusTag: {
        width: Display.w1(72),
        height: Display.w1(28),
        borderRadius: Display.w1(14),
        overflow: 'hidden',
        marginLeft: Display.w1(10),
        marginRight: Display.w1(5),
        marginTop: Display.w1(8),
        marginBottom: Display.w1(5)
    },
    statusTagFont: {
        fontSize: util.displayFontSizeLock(12),
        lineHeight: Display.w1(28),
        textAlign: 'center'
    },
    statusTagFont_ing: {
        color: 'white',
        backgroundColor: global_mainColor.mainColor,

    },
    statusTagFont_ed: {
        color: '#808080',
        backgroundColor: '#f6f6f6',
    },
    orderTitle: {
        flexDirection: 'row',
        paddingLeft: Display.w1(10),
        paddingRight: Display.w1(10),
        height: Display.w1(32)
    },
    orderNameFont: {
        fontSize: util.displayFontSizeLock(12),
        lineHeight: Display.w1(32),
        color: '#a9aeb2',
        textAlign: 'center'
    },
    orderContentFont: {
        color: "#37424d",
    },
    orderName: {
        width: Display.w1(180),
    },
    orderNumber: {
        width: Display.w1(54)
    },
    orderPrice: {
        width: Display.w1(54)
    },
    marginBottom: {
        marginBottom: Display.w1(8)
    },
    RelateGoodList: {
        flexDirection: 'row',
        width: width
    },
})
