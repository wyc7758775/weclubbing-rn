import React from 'react';
import {View, DeviceEventEmitter, TouchableOpacity, FlatList, RefreshControl, StyleSheet} from 'react-native'

import Toast from "react-native-root-toast"
import press from '../core/press'
import styles from "../core/styles"
import api from "../core/api"
import util from "../core/util"
import NavView from '../core/NavView'
import MultiView from "../component/multiview/index"
import TitleBar from "../component/TitleBar"
import TextView from "../component/TextView"

import Display from "../core/Display"
import Divider from "../component/Divider"
import MerchantClertNoteItem from "./MerchantClertNoteItem"
import WordLimitTextArea from "../component/WordLimitTextArea"
import {getTemplateSignContextList, addSignContext} from './detail/apis'
import signApi from '../pages/mainClerk/api/signApi';
import {getTitleOfShare} from '../pages/mainClerk/pages/detail/assets/utils'

class MerchantClertNoteList extends NavView {

    constructor(props) {
        super(props)
        const navRouter = this.props.navigation.state.params
        this.clerkId = navRouter && navRouter.clerkId
        this.clerkData = navRouter && navRouter.clerkData
        this.callback = navRouter && navRouter.callback

        this.currentSign = null
        this.newContent = ''
        this.isChangedSign = false

        this.siGnContentType = 'private' // 当前要查看的签名列表
        this.addType = 'private' // 当前要添加名片的类型

        this.state = {
            status: "content",
            list: [],
            newContent: '',
            isRefreshing: false,
            isChangeSign: false,
            currentTabIndex: 0, // 当前tab的所引致
            ingTempId: ''
        }
    }

    async componentDidMount() {
        await this.apiGetNewTempLate()
        await this.apiGetTempListByClerkId()
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkNoteAdd', this.refresh)
    }

    componentWillUnmount() {
        this.refreshListener && this.refreshListener.remove();
    }

    refresh = () => {
        this.apiGetTempListByClerkId()
    }

    load = () => {
        this.apiGetTempListByClerkId()
    }

    switchTab = (e) => {
        this.siGnContentType = e === 0 ? 'private' : 'public'
        this.setState({
            list: this.state[this.siGnContentType + 'SignContexts'],
            currentTabIndex: e,
        })
    }

    // 获取当前选择的模版
    apiGetNewTempLate = async () => {
        try {
            const _result = await signApi.getLastSignContext(this.clerkData.id)
            this.setState({
                ingTempId: _result ? _result.selfTableId : 0
            })
        } catch (e) {
        }
    }
    //  获取模版列表
    apiGetTempListByClerkId = async () => {
        try {
            const _result = await getTemplateSignContextList({clerkId: this.clerkId, type: 'public'})
            let data = [..._result.list]
            data.forEach(element => {
                element.isChange = false
            })
            const defaultContent = getTitleOfShare(this.clerkData)
            data.unshift({
                id: 0, content: defaultContent
            })

            this.setState({
                list: data
            }, () => {
                this.listDataIsChange()
            })
            return Promise.resolve()
        } catch (e) {
            return Promise.reject()
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }

    // 更新模版列表最新数据排序
    apiUpdateModifiedTimeSignContextSort = async () => {
        this.setState({
            status: 'loading'
        })
        try {
            await signApi.updateModifiedTimeSignContextSort({id: this.currentSign.id, clerkId: this.clerkId})
            return Promise.resolve()
        } catch (e) {
            Toast.show(e, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return Promise.reject()
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }

    // 过滤private和public两个列表数据
    filterSignContexts = (data) => {
        let privateSignContexts = []
        let publicSignContexts = []
        data && data.forEach(item => {
            if (item.type === 'private') {
                privateSignContexts.push(item)
            } else {
                publicSignContexts.push(item)
            }
        })

        this.setState({
            privateSignContexts: privateSignContexts,
            publicSignContexts: publicSignContexts,
            list: this.state.currentTabIndex === 0 ? privateSignContexts : publicSignContexts
        })
    }

    cancelBack = () => {
        this.addType = 'private'
        this.saveSign()
        return Promise.resolve()
    }

    saveSign = async () => {
        this.setState({
            status: 'loading'
        })
        try {
            if (this.newContent.trim() === '') {
                throw '新增模版内容为空'
            }
            const params = {
                content: this.newContent,
                clerkId: this.clerkId,
                title: this.newContent,
                // type: this.addType
                type: 'public'
            }
            await addSignContext(params)
            this.setState({
                newContent: ''
            })
            Toast.show("添加成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            this.load()
        } catch (e) {
            Toast.show(e, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }


    // 底部按钮确定签名
    select = async () => {
        if (!this.currentSign) return
        await this.apiUpdateModifiedTimeSignContextSort()
        this.callBackPage()
    }

    // 带参返回上一页
    callBackPage = () => {
        const ulitSignContent = this.currentSign || {content: this.newContent}
        this.callback && this.callback(ulitSignContent)
        this.exitView()
    }

    deleteNote = (data) => {
        if (data) {
            this.editData = data;
            util.AlertDialog("提示", "是否删除该留言模板", this.deleteConfirm);
        }
    }

    deleteConfirm = () => {
        this.setState({status: "loading"})
        api.clerk_template_del(this.editData.id, async () => {
            this.load()
            DeviceEventEmitter.emit('listenSignContext')
            Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        }, () => {
            this.load()
            DeviceEventEmitter.emit('listenSignContext')
        })
    }

    handleCurrentSign = (data) => {
        this.currentSign = data
        this.isChangedSign = true
        this.setState({
            isChangeSign: true
        })
        this.listDataIsChange(data)
    }

    //  确定当前选择的内容
    listDataIsChange = (currentSign) => {
        const {privateSignContexts, publicSignContexts, list} = this.state
        const currentSignData = currentSign || this.currentSign
        if (!currentSignData) return

        let tempList = [...list]
        tempList.map((item) => {
            item.isChange = false
            if (item.id === currentSignData.id) {
                item.isChange = true
            }
        })
        this.setState({
            list: tempList
        })
    }


    _keyExtractor = (item, index) => {
        return "note" + item.id + "index" + index;
    }

    flatListItem = (data) => {
        const item = data.item
        if (!item) return <View></View>
        return (
            <React.Fragment>
                <MerchantClertNoteItem ingTempId={this.state.ingTempId} handleChange={this.handleCurrentSign}
                                       key={'a' + item.id} del={this.deleteNote} edit={this.editNote} data={item}/>
                <View style={{marginLeft: Display.w(40), marginRight: Display.w(40)}}>
                    <Divider backgroundColor={"#ffffff"} key={'d' + item.id} height={Display.w1(10)}/>
                </View>
            </React.Fragment>
        )
    }

    _onRefresh() {
        if (this.state.isRefreshing) {
            return;
        }
        this.load();
    }

    titleView = () => {
        const title = "名片签名"
        return (
            <TitleBar leftView={this.getBackView()} titleView={title}/>
        )
    }

    contentTitleView = () => {
        return (
            <React.Fragment>
                <View style={[styles.line, styles.between, {marginBottom: Display.w1(12)}]}>
                    <TextView style={[curStyles.titleFont]}>新增签名</TextView>
                    <TouchableOpacity
                        onPress={press.onPress(this.saveSign)}
                    >
                        <TextView style={curStyles.subNameFont}>保存签名，并存入模版</TextView>
                    </TouchableOpacity>
                </View>
                <View style={{height: Display.w1(67)}}>
                    <WordLimitTextArea
                        value={this.state.newContent || ''}
                        isFocused={this.state.isFocused}
                        backgroundColor={'#fff'}
                        maxLength={30}
                        borderWidth={0}
                        placeholderString={"请文明填写，勿含任何涉及政治、暴力、色情、侮辱等信息"}
                        onPressChangeText={(text) => {
                            this.newContent = text
                        }}
                    />
                </View>
                <Divider margin={Display.w1(11)} backgroundColor={"#F1F2F5"} height={1}/>
                <View style={[styles.line, styles.middle]}>
                    <TextView style={[curStyles.titleFont, {
                        fontSize: this.state.currentTabIndex === 0 ? 16 : 14,
                        color: this.state.currentTabIndex === 0 ? '#27292B' : '#d8d8d8',
                        marginBottom: Display.w1(12),
                        marginTop: Display.w1(9)
                    }]}>
                        签名模版
                    </TextView>
                </View>

            </React.Fragment>
        )
    }

    contentView = () => {
        return (
            <View style={[curStyles.contentBox, styles.container]}>
                {this.contentTitleView()}
                <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
            </View>
        )
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <View style={[styles.centerView, {width: '100%'}]}>
                            {
                                [1, 2, 3, 3, 5, 5,].map((item, index) => {
                                    return <View key={index} style={{
                                        width: Display.w1(343),
                                        backgroundColor: '#f8f8f8',
                                        height: Display.w1(50),
                                        borderRadius: Display.w1(12),
                                        marginTop: Display.w1(12)
                                    }}/>
                                })
                            }
                        </View>
                    }
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>
        );
    }

    buttonView = () => {
        const {isChangeSign} = this.state
        const bgStyle = !isChangeSign ? {backgroundColor: '#2E6DFF1f'} : {}
        const fontColor = !isChangeSign ? {color: '#FFFBBB'} : {}
        return (
            <View style={[styles.line, styles.centerView, curStyles.touchWrap]}>
                <TouchableOpacity style={[curStyles.touchBtn, styles.centerView, bgStyle]} onPress={this.select}>
                    <TextView style={[curStyles.btnFont, fontColor]}>
                        确定模版
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }

    render = () => {
        return (
            <View style={[styles.container, {backgroundColor: global_mainColor.backgroundColor}]}>
                {this.titleView()}
                {this.contentView()}
                {this.buttonView()}
            </View>
        );
    }
}

export default MerchantClertNoteList

const curStyles = StyleSheet.create({
    contentBox: {
        marginTop: Display.w1(12),
        marginBottom: Display.w1(25),
        marginLeft: Display.w1(9),
        marginRight: Display.w1(9),
        borderRadius: Display.w1(12),
        backgroundColor: '#fff',
        paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(12)
    },
    titleFont: {
        fontSize: util.displayFontSize(14),
        color: '#27292B',
        fontWeight: '900'
    },
    subNameFont: {
        fontSize: 12, color: global_mainColor.mainColor
    },
    touchWrap: {
        marginBottom: Display.w1(48)
    },
    touchBtn: {
        width: Display.w1(351),
        height: Display.w1(44),
        borderRadius: Display.w1(22),
        backgroundColor: global_mainColor.mainColor
    },
    btnFont: {
        fontSize: util.displayFontSize(15),
        color: '#fff'
    },
    tabBox: {
        flex: 1
    }
})
