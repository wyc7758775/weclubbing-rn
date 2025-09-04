import React, { Component } from 'react'
import {
    View, Text,
    FlatList, StyleSheet,
    Image, Picker,
    TouchableOpacity,
    DeviceEventEmitter,
    Alert, RefreshControl, Dimensions
} from 'react-native'
// tools
import Display from "../../core/Display";
// components
import NavView from "../../core/NavView"
import TitleBar from '../../component/TitleBar'
import SearchBar from "../components/ComponentSearchBar"
// api
import {getBussinessCLientList, getClientListByKey} from "../../core/api/ground"
import ClientItem from "../TeamGround/components/ClientItem"
import NomalEmpty from "../../empty/NomalEmpty"
import MultiView from "../../component/multiview"
import util from "../../core/util";
// 3.contans
const ITEM_HEIGHT = Display.w1(134)
const { height, width } = Dimensions.get('window')

export default class BusinessClients extends NavView{
    constructor(props) {
        super(props)
        this.state = {
            plachholderString: props.navigation.state.params.plachholderString,
            storeCode: props.navigation.state.params.storeCode ? props.navigation.state.params.storeCode: null,
            pageIndex: 1,
            pageLimit: 100,
            searchKey: '',
            mainList: [],
            isSearching: false,
            loadingStatus: 'content'
        }
    }

    render() {
        return (
            <View>
                <TitleBar leftView={this.getBackView()}  titleView={'搜索'}></TitleBar>
                {
                    this.searchView()
                }
                {
                    this.renderView()
                }
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={styles.mainBox}>
                {
                    this.state.isSearching ? null : this.hostoryView()
                }
                <MultiView status={this.state.loadingStatus} renderContentView={this.clientsByStoreCodeView} />
            </View>
        )
    }
    searchView = () => {
        return (
            <View  style={[styles.inTheMiddle]}>
                <View style={[styles.searchBox]}>
                    <SearchBar autoFocus={false} placeholderString={this.state.plachholderString} backgroundColor={'white'} search={this.getSearchKey}/>
                </View>
            </View>
        )
    }
    hostoryView = () => {
        return (
            <View  style={styles.mainBox}>
                <View style={[styles.inTheRow]}>
                    <Text style={styles.titleFont}>搜索历史</Text>
                    <TouchableOpacity>
                        <Text  style={styles.clearFont}>清空</Text>
                    </TouchableOpacity>
                </View>
                <View style={[styles.companys]}>
                    <TouchableOpacity>
                        <View style={[styles.inTheRowNoBetween, styles.companyItem]}>
                            <Image source={require('../../img/search.png')} style={[styles.imgBox]}/>
                            <Text style={{lineHeight: Display.w1(20), color: "#525558"}}>
                                XXXX公司
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
    // 客户搜索
    clientsByStoreCodeView = () => {
        return (
            <View  style={{height: Display.w1(height) - Display.w1(190)}}>
                <FlatList
                    data={this.state.mainList}
                    renderItem={({item}) =>
                        <View style={[styles.itemCenter, styles.marginBottom]}>
                            <ClientItem navPage={this.navClient} clientInfo={item}></ClientItem>
                        </View>
                    }
                    removeClippedSubviews={true}
                    getItemLayout={(data, index) => (
                        {length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index}
                    )}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.state.mainList.length === 0 ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                            }
                        </TouchableOpacity>
                    }
                />
            </View>
        )
    }
    // APIS
    apiGetClientListByKey = (e) => {
        const newParams = {
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit,
            storeCode: this.state.storeCode,
            searchKey: e
        }
        getClientListByKey(newParams, this.getClientsByKeySuccess, this.getClientsByKeyError)
    }
    getClientsByKeySuccess = (status, resultCode, message, data) => {
        console.log(data)
        this.setState({
            mainList: data.list,
            loadingStatus: 'content'
        })
    }
    getClientsByKeyError = (status, resultCode, message, data) => {
        console.log(message)
    }
    // data active
    getSearchKey = (e) => {
        this.setState({
            mainList: [],
            isSearching: true,
            loadingStatus: 'loading'
        })
        this.apiGetClientListByKey(e)
    }
    // routers
    navClient = (e) => {
        let routerParms = Object.assign({}, e, {
            userCode: e.userCode,
            userId: e.userId,
            userNickname: e.name,
            userHeadimg: e.headimg,
            createdTime: e.createdTime,
            storeCode: this.state.storeCode
        })
        this.props.navigation.navigate('ClientDetail', routerParms)
    }
}
const styles = StyleSheet.create({
    mainBox: {
        paddingLeft: Display.w1(16),
        paddingRight: Display.w1(16),
        marginTop: Display.w1(20),
        marginBottom: Display.w1(16)
    },
    searchBox: {
        backgroundColor: 'white',
        marginTop: Display.w1(12),
        // marginBottom: Display.w1(12),
        width: Display.w1(343),
        borderRadius: Display.w1(16),
    },
    companys: {
        marginTop: Display.w1(16)
    },
    companyItem: {
        height: Display.w1(20),
        marginBottom: Display.w1(20)
    },
    titleFont: {
        fontSize: util.displayFontSizeLock(14),
        color: "#525558"
    },
    clearFont: {
        fontSize: util.displayFontSizeLock(12),
        color: global_mainColor.mainColor
    },
    inTheMiddle: {
        justifyContent: 'center',
        alignContent: 'center',
        flexDirection: 'row',
    },
    inTheRowNoBetween: {
        flexDirection: 'row',
        alignContent: 'center',
    },
    inTheRow: {
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'space-between'
    },
    imgBox: {
        width: Display.w1(14),
        height: Display.w1(14),
        tintColor:'#9a9a9a',
        marginTop: Display.w1(4),
        marginRight: Display.w1(10)
    },
    marginBottom: {
        marginBottom: Display.w1(8)
    },
    itemCenter: {
        alignItems: 'center'
    },
})
