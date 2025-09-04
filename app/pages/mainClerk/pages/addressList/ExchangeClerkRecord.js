import React from 'react'
import { View, TouchableOpacity, StyleSheet, DeviceEventEmitter } from 'react-native'
import NavView from '../../../../core/NavView'
import NewFlatList from '../../../../component/new-FlatList'
import TitleBar from "../../../../component/TitleBar"
import server from '../../api/addressList'
import Display from '../../../../core/Display'
import TextView from '../../../../component/TextView'
import styles from '../../../../core/styles'
import ImageCache from "../../../../component/ImageCache"
import api from '../../../../core/api'
import Toast from "react-native-root-toast"

import MainClerkMessageMgr from "../../../../noticemessege/MainClerkMessageMgr";

const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }


export default class ExchangeClerkRecord extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            recordList: [],
            pageSize: 20,
            pageIndex: 1,
            refreshing: false,
        }
    }

    componentDidMount() {
        this.initApi()
        //设置已读
        if (MainClerkMessageMgr.getExchangeClerkApplyCount()) {
            MainClerkMessageMgr.exchangeClerkApplySetRead();
        }
    }

    initApi = async () => {
        try {
            const data = await server.getApplyList({
                index: this.state.pageIndex,
                limit: this.state.pageSize
            })
            console.warn(data)
            if (!data) {
                throw '出错'
            }

            const currentRecordList = this.state.refreshing !== 1 ? data : [...this.state.recordList, ...data]
            this.setState({
                recordList: currentRecordList,
                refreshing: 0
            })
        } catch (e) {
            console.log(e)
            this.setState({
                refreshing: 0
            })
        }
    }
    /**
     * 1是单方面收藏，2是申请中，3是已交换、已同意，4是已过期
     */
    handleAgreenApply = async (currentClerk) => {
        if (Number(currentClerk.status) !== 2) return
        try {
            if (!currentClerk) {
                throw '获取该名片数据异常'
            }
            if (Number(currentClerk.status) !== 2) {
                throw '当前名片状态异常'
            }
            const parmas = {
                apply_clerkId: currentClerk.clerkId,
                merchantCode: currentClerk.toOthersMerchantCode,
                clerkId: currentClerk.toOthersClerkId,
                userId: api.d.user.id,
                status: 3,
            }

            const data = await server.handleExchangeClerk(parmas)
            if (!data) {
                throw '数据异常，请联系客服'
            }
            Toast.show('交换名片成功', TOAST_MSG)
            this.setState({
                pageIndex: 0,
                refreshing: false,
            }, () => {
                DeviceEventEmitter.emit('cardCollectionSuccess')
                this.initApi()
            })
        } catch (e) {
            Toast.show(e, TOAST_MSG)
        }
    }

    _onRefresh = () => {
        this.setState({
            pageIndex: 0,
            refreshing: false,
        }, () => {
            this.initApi()
        })
    }
    _onEndReached = () => {
        const { pageIndex } = this.state

        this.setState({
            pageIndex: pageIndex + 1,
            refreshing: 1
        }, () => {
            this.initApi()
        })
    }

    /**
     * 1. 名片交换列表的审核列表，加了个recordLabel字段，注意判空，遇到空默认是已添加
     * 2. 当前记录的标签，ongoing进行中，added已添加，expired已过期
     * 3. 与原来的status一起判断，优先判断status，如果status不等于2，就显示这个label
     */
    // 1是已收藏，2是已申请，3是已交换

    itemView = ({ item, index }) => {
        const TEXT_BY_STATUS = ['异常', '同意', '已添加']
        const TEXT_BY_LABEL = {
            'ongoing': '进行中',
            'added': '已添加',
            'expired': '已过期',
        }
        let currrentText = TEXT_BY_STATUS[Number(item.status) - 1]
        if (Number(item.status) !== 2) {
            currrentText = item.recordLabel && TEXT_BY_LABEL[item.recordLabel] || '已添加'
        }

        const bgColor = Number(item.status) === 2 ? '#2E6DFF' : '#F1F2F5'
        const textColor = Number(item.status) === 2 ? '#fff' : '#DADEE2'

        return (
            <View style={[styles.line, styles.middle, styles.between, curStyles.itemWrap]} key={index + item.clerkId}>
                <ImageCache
                    width={Display.w1(40)}
                    height={Display.w1(40)}
                    borderRadius={Display.w1(8)}
                    source={api.toSource(item.headimg)}
                />
                <View style={[styles.line, styles.middle, styles.between, curStyles.itemBox]}>
                    <TextView style={{width: Display.w1(210)}}>
                        {item.name}
                    </TextView>
                    <TouchableOpacity
                        onPress={() => this.handleAgreenApply(item)}
                        style={[curStyles.itemTouchBox, styles.centerView, { backgroundColor: bgColor }]}>
                        <TextView style={[curStyles.itemTouchFont, { color: textColor }]}>
                            {currrentText}
                        </TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

    titleBarView = () => {
        return <TitleBar
            leftView={this.getBackView()}
            titleView={'名片交换记录'}
        />
    }

    ContentView = () => {
        const { pageSize, refreshing, recordList } = this.state
        return (
            <NewFlatList
                FlatRef={scrollView => this.refClerk = scrollView}
                data={recordList}
                removeClippedSubviews={true}
                renderItem={this.itemView}
                pageSize={pageSize}
                refreshing={refreshing}
                onRefresh={this._onRefresh}
                onEndReached={this._onEndReached}
                keyExtractor={(item, index) => index + item.clerkId}
            />
        )
    }

    render() {
        return (
            <React.Fragment>
                {this.titleBarView()}
                {this.ContentView()}
            </React.Fragment>
        )
    }
}

const curStyles = StyleSheet.create({
    itemWrap: {
        paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(16),
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: '#F1F2F5',
        backgroundColor: '#fff'
    },
    itemBox: {
        width: Display.w1(296),
        marginLeft: Display.w1(12),
    },
    itemTouchBox: {
        paddingHorizontal: Display.w1(15),
        paddingVertical: Display.w1(3),
        borderRadius: Display.w1(4),
        backgroundColor: '#2E6DFF'
    },
    itemTouchFont: {
        fontSize: 13,
        color: '#fff'
    }
})
