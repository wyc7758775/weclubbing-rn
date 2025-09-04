'use strict';
import React from 'react'
import {View, Image, TouchableOpacity, Dimensions, DeviceEventEmitter, RefreshControl} from 'react-native'
import Toast from "react-native-root-toast"
import styles from "../core/styles"
import util from "../core/util"
import NavView from '../core/NavView'
import press from "../core/press"
import Display from "../core/Display"
import UserView from "../core/UserView"
import api from "../core/api"

import TextInput from "../component/textinput/index"
import TextView from "../component/TextView"
import TitleBar from "../component/TitleBar"
import MultiView from "../component/multiview/index"
import MerchantClerkOccasionQrcode from "./MerchantClerkOccasionQrcode"
import NewFlatList from '../component/new-FlatList'

const screenW = Dimensions.get('window').width

class MerchantClerkOccasionNew extends NavView {

    constructor(props) {
        super(props);

        //默认名填时间
        var strTime = util.format(new Date().getTime(), 'YYYY年MM月DD日');
        this.state = {
            status: 'content',
            name: strTime,
            list: [],//所有名片列表
            curSelectIndex: 0,//当前选择的名片
            isRefreshing: false,

            currentSelectId: null,
            currentHeadimg: null,

            skip: 0,
            limit: 2,
            refreshing: false
        };
        this.skip = 0;
        this.limit = 5;
        this.more = true;
        this.isLoadMore = false;
    }

    componentDidMount() {
        this.apiInit()

        // this.load();
        this.listener = DeviceEventEmitter.addListener('ClerkListReload', this.load);
        this.listenerClerkEdit = DeviceEventEmitter.addListener('MerchantClerkEdit', this.load);
    }

    componentWillUnmount() {
        this.listener.remove();
        this.listenerClerkEdit.remove();
    }

    apiInit = () => {
        const {skip, limit, refreshing} = this.state
        console.log(skip)
        api.clerk_mine_list(skip * limit, limit, '', (status, resultCode, message, data) => {
            console.log(data)
            if (data) {
                const tempArray = []
                data.map((item, index) => {
                    if (item.status === 1 && item.merchantCode && item.merchantCode !== 'temporary') {
                        tempArray.push(item)
                    }
                })
                const currentArray = refreshing !== 1 ? tempArray : [...this.state.list, ...tempArray]

                this.setState({
                    list: currentArray
                })
            }
            this.setState({
                refreshing: 0
            })
        }, () => {
            Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        })
    }

    _onRefresh = () => {
        this.setState({
            skip: 0,
            refreshing: false
        }, () => {
            this.apiInit()
        })
    }

    _onEndReached = () => {
        const {skip} = this.state

        this.setState({
            skip: skip + 1,
            refreshing: 1
        }, () => {
            this.apiInit()
        })
    }

    selectClerk = (index) => {
        const { list } = this.state
        const tempArray = Array.from(list)
        tempArray.forEach((item, tempIndex) => {
            item.isNike = false
            if (tempIndex === index) {
                item.isNike = true
                this.setState({
                    currentSelectId: item.id,
                    currentHeadimg: item.headimg
                })
            }
        })
        // isNike
        this.setState({list: tempArray})
    }

    btnNewOccasion = () => {
        const { name, currentSelectId, list, currentHeadimg } = this.state

        if (name.length == 0) {
            Toast.show('请填写场合名称', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return
        }

        if (list.length == 0) {
            Toast.show('请创建并选择名片', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return
        }

        if (!currentSelectId || !currentHeadimg) return;

        const params = {
            userId : api.d.user.id,
            groupName: this.state.name,
            clerkId: currentSelectId,
            headimg: currentHeadimg
        }
        api.clerk_situation_add(params, this.clerk_situation_add_success, this.clerk_situation_add_error)
        this.setState({status: 'loading'})
    }

    clerk_situation_add_success = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        Toast.show('创建场合成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('MerchantOccasionNew');
        this.openView('MerchantClerkOccasionQrcode', {
            id: data,
            occasionName: this.state.name,
            go_back_key: this.props.navigation.state.key
        })
    }

    clerk_situation_add_error = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        Toast.show('创建场合失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    btnNewClerkTemp = () => {
        this.openView('MerchantClerkTempNew');
    }

    openQrcode = (data) => {
        this.openView('MerchantClerkQrcode', {data: data});
    }

    getClerkItemView = ({item, index}) => {
        let data = item
        if (!data) {
            return null
        }
        // 判断是否是临时名片
        let merchantName = ''
        let merchantAddr = ''
        if (data.merchantCode == "temporary") {
            merchantName = data.company ? data.company : ''
            merchantAddr = data.addr ? data.addr : ''
        } else {
            merchantName = data.merchantName ? data.merchantName : ''
            merchantAddr = data.merchantAddr ? data.merchantAddr : ''
        }

        return (
            <View key={index}>
                <TouchableOpacity activeOpacity={1} style={[{
                    height: Display.w1(186),
                    borderRadius: 6,
                    marginTop: Display.w1(10),
                    marginLeft: Display.w1(15),
                    marginRight: Display.w1(15),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15),
                    paddingTop: Display.w1(10),
                    paddingBottom: Display.w1(10),
                    borderWidth: 1,
                    borderColor: data.isNike ? global_mainColor.mainColor : '#eeeeee'
                }]}
                                  onPress={press.onPress(this.selectClerk, index)}
                >
                    <View style={[styles.line]}>
                        <Image style={{width: Display.w1(60), height: Display.w1(60), borderRadius: 4}}
                               source={api.toSource(data.headimg)}/>
                        <View style={styles.flex}/>
                        {
                            data.merchantCode == "temporary" ?
                                null
                                :
                                <TouchableOpacity onPress={press.onPress(this.openQrcode, data)}>
                                    <Image style={{width: Display.w1(24), height: Display.w1(24)}}
                                           source={require('../img/icon/Hpqrcode.png')}/>
                                </TouchableOpacity>
                        }
                    </View>
                    <View style={[styles.line, styles.bottom, {marginTop: Display.w1(10)}]}>
                        <TextView style={{fontSize: 18, color: '#323232'}}>{data.name}</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0',
                            marginLeft: Display.w1(10)
                        }}>{data.position}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize: 14, color: '#323232'}}>{data.phone}</TextView>
                    </View>
                    <View style={[styles.flex, styles.line, styles.middle]}>
                        <View style={{width: Display.w1(44), height: 1, backgroundColor: '#eee'}}/>
                        <View style={styles.flex}/>
                    </View>
                    <View>
                        <TextView style={{fontSize: 14, color: '#a0a0a0'}} ellipsizeMode={"tail"}
                                  numberOfLines={2}>{merchantName}</TextView>
                        <TextView style={{fontSize: 14, color: '#a0a0a0'}} ellipsizeMode={"tail"}
                                  numberOfLines={2}>{merchantAddr}</TextView>
                    </View>
                </TouchableOpacity>
                {/*选择钩*/}
                {
                    data.isNike  ?
                        <View style={[styles.absolute, {
                            top: Display.w1(10) - Display.w1(12),
                            right: Display.w1(15) - Display.w1(12)
                        }]}>
                            <Image source={require('../img/icon/hook.png')}
                                   style={{width: Display.w1(24), height: Display.w1(24)}}/>
                        </View>
                        :
                        null
                }
            </View>
        );
    }

    renderContentView = () => {
        const {list, skip, refreshing} = this.state

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'新建场合'}/>
                <NewFlatList
                    data={list}
                    removeClippedSubviews={true}
                    ListHeaderComponent={this.HeaderView}
                    renderItem={this.getClerkItemView}
                    pageSize={skip}
                    refreshing={refreshing}
                    onRefresh={this._onRefresh}
                    onEndReached={this._onEndReached}
                />
                <TouchableOpacity
                    style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, width: screenW, height: Display.w1(44)}]}
                    activeOpacity={0.95}
                    onPress={press.onPress(this.btnNewOccasion)}>
                    <TextView style={{color: '#ffffff', fontSize: 16}}>完成创建</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    HeaderView = () => {
        return (
            <React.Fragment>
                <TextView style={{
                    fontSize: 18,
                    color: '#323232',
                    fontWeight: '500',
                    marginLeft: Display.w1(15),
                    marginTop: Display.w1(20)
                }}>场合名称</TextView>
                <View style={{
                    height: Display.w1(45),
                    marginTop: Display.w1(10),
                    marginLeft: Display.w1(15),
                    marginRight: Display.w1(15),
                    borderWidth: 1,
                    borderColor: "#eeeeee",
                    borderRadius: 6
                }}>
                    <TextInput
                        placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                        value={this.state.name} maxLength={50}
                        onChangeText={(name) => {
                            this.setState({name: name});
                        }}
                        style={[{flex: 1, fontSize: 14, color: '#323232'}]}
                    />
                </View>
                <TextView style={{
                    fontSize: 18,
                    color: '#323232',
                    fontWeight: '500',
                    marginLeft: Display.w1(15),
                    marginTop: Display.w1(30)
                }}>选择名片</TextView>
            </React.Fragment>
        )
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

    render() {
        return (
            <UserView view={this.renderView}/>
        );
    }

}

export default MerchantClerkOccasionNew;
