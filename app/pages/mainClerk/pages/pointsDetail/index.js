import React from 'react'
import {
    View, Platform, Dimensions, FlatList, Image, DeviceEventEmitter, TouchableOpacity
} from "react-native"

import NavView from "../../../../core/NavView"
import MultiView from "../../../../component/multiview"
import Header from './header'

import styles from "../../../../core/styles"
import constant from "../../../../core/constant"
import service from '../../api'
import WebView from "../../../../component/cusWebView/CusWebView"
import api from "../../../../core/api";
import TagData from "./tagData";
import PointsItem from "./item";
import ListHeader from "./listHeader";
import util from "../../../../core/util";

export default class PointsWebview extends NavView {
    constructor(props) {
        super(props)
        const routerParams = this.props.navigation.state.params
        const routerParamsState = routerParams.state
        this.screenH = Dimensions.get('window').height
        this.bottom = 0
        this.screenW = Dimensions.get('window').width
        this.state = {
            status: 'loading',
            mainStoreCode: routerParams.mainStoreCode,
            styleId: routerParams.styleId,
            routerKey: routerParams.routerKey,
            isClerkListRouteKey: routerParams.isClerkListRouteKey,
            storeList: [],
            storePointsList: [],
            isShowWeb: false,
            districtLevel: '全国',

            mainStorePoint: [],

            partnerNumber: 0, clerkNumber: 0, volumeNumber: 0, countNumber: 0,

            provinceDataArray: [],
            cityDataArray: [],

            lineBranchData: [],

            titleName: '全国', // header内容动态化
            scrollEnabled: true,
            currentHeight: constant.WINDOW.height / 2,
            headerTitleBgColor: '#ffffff00',

            routerParamsState,
            // branchConfigData, pageAllStoreData, merchantConfigData
        }
    }

    componentDidMount() {
        const { isClerkListRouteKey } = this.state
        this.setState({
            status: 'loading'
        })
        if (isClerkListRouteKey) {
            this.getLocalStore()
            this.init()
        } else {
            console.warn('你是通过路由代参过来渲染的')
            this.navPropData()
        }
    }
    componentWillUnmount() {
        DeviceEventEmitter.emit('combakToPointsDetail')
    }
    getLocalStore = async () => {
        const { mainStoreCode } = this.props
        const data = await IndexedDB.get({ key: `智控地图`, callBackType: 'obj', id: mainStoreCode })
        const { branchConfigData, pageAllStoreData, merchantConfigData } = data

        this.packMainStorePoint(branchConfigData)

        this.getBranchDataSuccess(pageAllStoreData.list)
        this.getAllBranchStore(pageAllStoreData.list)
        this.getLineBranchDataSuccess(pageAllStoreData.list)

        this.getStaticeData(merchantConfigData, pageAllStoreData)
    }
    init = async () => {
        try {
            const { mainStoreCode } = this.state
            const branchConfigData = await service.listMerchantListConfig({ merchantCode: mainStoreCode })
            this.packMainStorePoint(branchConfigData)

            const branchData = await service.pageBranchStoreList({ merchantCode: mainStoreCode })
            // console.log('pointsDetail分店数据：', branchData)
            this.getBranchDataSuccess(branchData.list) // 渲染list界面
            this.getAllBranchStore(branchData.list) // 
            this.getLineBranchDataSuccess(branchData.list)

            // 1. 获取valueShow 中四大金钢的四个字段
            // 2. 当前经营的项目范围
            const merchantConfigData = await service.getMerchantConfig({ merchantCode: mainStoreCode })
            this.getStaticeData(merchantConfigData, branchData)

            IndexedDB.set('智控地图', {
                branchConfigData,
                pageAllStoreData: branchData,
                merchantConfigData,
            }, mainStoreCode)
        } catch (erro) {
            this.setState({
                status: 'content'
            })
        }
    }
    navPropData = () => {
        if (!this.state.routerParamsState) return
        const { branchConfigData = {}, pageAllStoreData, merchantConfigData } = this.state.routerParamsState
        this.packMainStorePoint(branchConfigData)

        this.getBranchDataSuccess(pageAllStoreData.list)
        this.getAllBranchStore(pageAllStoreData.list)
        this.getLineBranchDataSuccess(pageAllStoreData.list)

        this.getStaticeData(merchantConfigData, pageAllStoreData)
        this.setState({
            status: 'content'
        })
    }
    packMainStorePoint = (branchConfigData) => {
        try {
            if (branchConfigData) {
                branchConfigData.map(item => {
                    if (item.code === 'chain.amap.geo') {
                        const currentMerchantData = JSON.parse(item.value)
                        if (!Object.keys(currentMerchantData).length) {
                            /**
                             * 这么很骚气，因为数据都是空的，所有搞一个假的数据，让背景图出来先。其实还有更加好的选择。就是获取失败的话，就展示背景图就可以了
                             */
                            this.setState({
                                mainStorePoint: [108, 22],
                                isShowWeb: true,
                            })
                        } else {
                            const {
                                lat, lng
                            } = currentMerchantData && currentMerchantData.provincedata && currentMerchantData.provincedata.center
                            this.setState({
                                mainStorePoint: [lng, lat]
                            })
                        }
                    }
                })
            }
        } catch (e) { }
    }

    apiGetBranchData = async (param) => {
        const { mainStoreCode } = this.state
        let districtType, districtCode
        if (param == '') {
            districtType = null
            districtCode = null
        } else {
            districtCode = param.cityCode
            if (param.level === 'province') {
                districtType = 'gdProvince'
            }
            if (param.level === 'city') {
                districtType = 'gdCity'
            }
        }
        this.setState({
            districtLevel: param.name
        })
        let navParams = {
            merchantCode: mainStoreCode,
            districtType, districtCode
        }
        const branchData = await service.pageBranchStoreList(navParams)
        this.getBranchDataSuccess(branchData.list)
    }

    getBranchDataSuccess = (data) => {
        if (data && data.length) {
            this.setState({
                storeList: data
            })
        }
    }
    getRandomColor = () => {
        return '#FFE3AB' // 产品不喜欢随机颜色
    }
    getLineBranchDataSuccess = (data) => {
        if (!data) return
        const tempBranchData = []
        data.map(item => {
            if (item.amapGeo) {
                const currentData = JSON.parse(item.amapGeo)
                const currentItem =
                    currentData.provincedata
                        ? currentData.provincedata.center
                        : currentData.lnglat
                            ? currentData.lnglat
                            : currentData.citydata
                                ? currentData.citydata.center
                                : null

                if (currentItem) {
                    let tempObj = {
                        value: [currentItem.lng, currentItem.lat],
                        color: this.getRandomColor()
                    }
                    tempBranchData.push(tempObj)
                }

            }
        })
        this.setState({
            lineBranchData: tempBranchData,
            isShowWeb: true
        })
    }
    packLineData = () => {
        const { lineBranchData, mainStorePoint } = this.state
        const branchStoreItem = []
        lineBranchData.map(item => {
            let itemObj = {
                coords: [
                    mainStorePoint,
                    item.value,
                ],
                lineStyle: {
                    color: item.color
                }
            }
            branchStoreItem.push(itemObj)
        })
        return branchStoreItem
    }

    getAllBranchStore = (data) => {
        if (data && data.length > 0) {
            const provinceDataArray = []
            const cityDataArray = []
            data.map(item => {
                const amapGeo = JSON.parse(item.amapGeo)
                if (amapGeo && (amapGeo.provincedata || amapGeo.citydata)) {
                    let provinceData = amapGeo.provincedata || amapGeo.citydata
                    let cityData = amapGeo.citydata || amapGeo.provincedata
                    provinceDataArray.push({
                        name: provinceData.name,
                        cityCode: provinceData.adcode,
                    })
                    cityDataArray.push({
                        name: cityData.name,
                        cityCode: cityData.adcode,
                    })
                    // TODO: 还需要对上面的进行去重复
                }
            })
            this.setState({
                provinceDataArray, cityDataArray,
            })
        }
    }

    getStaticeData = (merchantConfigData, branchData) => {
        if (merchantConfigData) {
            const merchantConfigShow = JSON.parse(merchantConfigData.valueShow) // businessScope
            this.setState({
                partnerNumber: branchData.list[0].cardNum,
                clerkNumber: parseInt(merchantConfigShow.customerCount),
                volumeNumber: parseInt(merchantConfigShow.orderCount),
                countNumber: parseInt(merchantConfigShow.amountSumYuan),

            })
        }
    }

    _onLoadEnd = () => {
        console.warn('大兄弟你好啊')
        this.setState({
            status: 'content'
        })
    }
    _onMessage = (event) => {
        if (!event.nativeEvent || !event.nativeEvent.data) return

        let tempData = JSON.parse(event.nativeEvent.data)
        // console.log('HTML的回调：', tempData)
        switch (tempData.type) {
            case 'handleMapPoints':
                this.apiGetBranchData(tempData.data)
                this.setState({
                    titleName: tempData.data.name
                })
                break
            case 'onMouseDown':
                this.setState({
                    scrollEnabled: false
                })
                break
            case 'onMouseup':
                this.setState({
                    scrollEnabled: true
                })
                break
            case 'getHeight':
                this.setState({
                    currentHeight: tempData.height
                })
                break
            default:
                break
        }
    }

    packHtml = () => {
        let htmlSource =
            Platform.OS === 'ios' // || constant.ISDEBUG
                ? require('../html/PointsListBack.html')
                : {
                    uri: 'file:///android_asset/card/PointsListBack.html'
                }
        return htmlSource
    }

    bootstrapJS = () => {
        const {
            provinceDataArray,
            cityDataArray,
            styleId
        } = this.state
        const pixFont = 1;

        const data = {

            provinceDataArray,
            cityDataArray,
            branchStoreArray: [],
            styleId,
            initLineData: this.packLineData(),
            pixFont
        }
        return `init(${JSON.stringify(data)})`
    }

    _onScroll = (e) => {
        const y = e.nativeEvent.contentOffset.y
        let bgColor = '#ffffff'
        let trans = '00'
        let num = 0
        if (y < this.screenW * 2 / 3) {
            num = parseInt(y / (this.screenW * 2 / 3) * 256);
            if (num > 0) {
                trans = "" + (parseInt(num / 16)).toString(16) + "" + (num % 16).toString(16);
            }
        } else {
            trans = "ff"
        }
        bgColor += trans
        this.setState({
            headerTitleBgColor: bgColor
        })
    }
    swithFlatList = () => {
        if (this.state.scrollEnabled) return
        this.setState({
            scrollEnabled: true
        })
    }
    headerView = () => {
        const { districtLevel, styleId } = this.state
        const merchantType = 'branchStore'

        return (
            <React.Fragment>
                <WebView
                    style={[{ width: constant.WINDOW.width, height: this.state.currentHeight }]}
                    onLoadEnd={this._onLoadEnd}
                    onMessage={this._onMessage}
                    allowFileAccess={true}
                    originWhitelist={['*']}
                    source={this.packHtml()}
                    injectedJavaScript={this.bootstrapJS()}
                    javaScriptEnabled={true}
                />
                <TagData onPressIn={this.swithFlatList} state={this.state} merchantType={merchantType} styleId={styleId} />
                <ListHeader districtLevel={districtLevel} merchantType={merchantType} styleId={styleId} />
            </React.Fragment>
        )
    }
    mainView = () => {
        const { isShowWeb } = this.state
        if (!isShowWeb) {
            return <Image blurRadius={500} style={{ width: '100%', height: '100%' }}
                source={api.toSource(`http://izsyue.com/assets/h5-project/img/mainStore/map_bg11.png?x-oss-process=image/resize,w_10`)} />
        }

        return (
            <View style={[styles.container, { backgroundColor: '#33393E' }]}>
                <FlatList
                    onScroll={this._onScroll}
                    onPress={this.swithFlatList}
                    scrollEnabled={this.state.scrollEnabled}
                    ListHeaderComponent={this.headerView}
                    renderItem={this.posintItemView}
                    data={this.state.storeList}
                    extraData={this.state}
                    keyExtractor={(item, index) => index.toString()}
                />
            </View>
        )
    }

    posintItemView = ({ item, index }) => {
        const { districtLevel, styleId } = this.state
        return (
            <React.Fragment key={index}>
                <PointsItem onPressIn={this.swithFlatList} districtLevel={districtLevel} styleId={styleId} data={item} navDetail={this._navDetail} />
            </React.Fragment>
        )
    }

    _navDetail = (data) => {
        if (Platform.OS === 'ios') {
            this.changeView("GuideRealEstate", { code: data.code, goKye: 'pointsPage' })
            //util.touchRouterWechat(data.code,'home',  { code: data.code, goKye: 'pointsPage' });
        } else {
            this.openView("GuideRealEstate", { code: data.code, goKye: 'MainClerk' })
            //util.touchRouterWechat(data.code,'home',  { code: data.code, goKye: 'MainClerk' });
        }
        return
        if (this.state.routerKey === 'MainClerk') {
            this.openView("GuideRealEstate", { code: data.code, goKye: 'MainClerk' })
            //util.touchRouterWechat(data.code,'home',  { code: data.code, goKye: 'MainClerk' });
        } else {
            this.changeView("GuideRealEstate", { code: data.code, goKye: 'pointsPage' })
            //util.touchRouterWechat(data.code,'home',  { code: data.code, goKye: 'pointsPage' });
        }
    }

    render() {
        return (
            <React.Fragment>
                <MultiView status={this.state.status} renderContentView={this.mainView} />
                <Header headerTitleBgColor={this.state.headerTitleBgColor} titleName={this.state.titleName} />
            </React.Fragment>
        )
    }
}
