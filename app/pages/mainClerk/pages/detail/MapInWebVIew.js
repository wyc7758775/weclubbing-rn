import React from 'react'
import { View, StyleSheet, Platform, TouchableOpacity, DeviceEventEmitter } from 'react-native'

import PropTypes from 'prop-types'

import NavView from '../../../../core/NavView'
import WebView from '../../../../component/cusWebView/CusWebView'

import Display from '../../../../core/Display'
import styles from "../../../../core/styles"
import util from "../../../../core/util"
import service from '../../api'
import api from '../../../../core/api'
import TextView from '../../../../component/TextView'
import ImageCache from '../../../../component/ImageCache'
const timestamp = new Date().getTime()

export default class MapInWebVIew extends NavView {

    static defaultProps = {
        styleId: 'card_control',
        getStatus: null,
        getEchantShowState: null,
        marginTop: 0,
        marginBottom: Display.w1(16),
    }
    static props = {
        styleId: PropTypes.string,
        navFun: PropTypes.func,
        getStatus: PropTypes.func,
        getEchantShowState: PropTypes.func,
        marginTop: PropTypes.number,
        marginBottom: PropTypes.number,
    }

    constructor(props) {
        super(props)
        this.state = {
            status: 'loading',
            projectChant: [],
            projectItemData: [],
            projectNumber: 0,

            mainStorePoint: [108.320004, 22.82402],
            provinceNumber: 0,
            pointNumber: 0,
            currentHeight: 267,
            cityNumber: 0,

            branchConfigData: {},
            branchData: {},
            merchantConfigData: {},

            mainStoreProvinceCode: null,
            mainStoreCityCode: null,

            isShowEchart: false,
            isEmptyByMap: false, // 新入组商家没有定位
            isEmptyByProject: false // 新入驻的商家没有项目
        }
    }
    removeEventListoenner = () => {
        // BackHandler.removeEventListener('hardwareBackPress', this.onBackHandler)
    }
    navOperatingPoint = () => {
        const { code, navFun, navRouter } = this.props
        if (navFun) {
            navFun({ mainStoreCode: code, styleId: this.props.styleId, state: this.state, isClerkListRouteKey: false })
            // this.closeMapView()
            return
        }
        navRouter && navRouter({ mainStoreCode: code, styleId: this.props.styleId, state: this.state, isClerkListRouteKey: false })
        // this.openView('PointsDetail', { mainStoreCode: code, styleId: this.props.styleId, state: this.state, isClerkListRouteKey: false })
        // this.closeMapView()
    }

    closeMapView = () => {
        // this.setState({
        //     isShowEchart: false
        // })
    }

    componentDidMount() {
        // this.pointsRouteListenerNews = DeviceEventEmitter.addListener('combakToPointsDetail', () => {
        //     this.setState({
        //         isShowEchart: true
        //     })
        // })
        this.getLocalStore()
        this.init()
    }
    componentWillUnmount() {
        // this.pointsRouteListenerNews && this.pointsRouteListenerNews.remove()
    }
    // ! 这个位置由于是需要加载本地的网页，所以数据肯定不会实时的展示的，这个是一个体验的问题，暂时不表
    getLocalStore = async () => {
        const { code, getEchantShowState } = this.props
        const data = await IndexedDB.get({ key: `智控地图`, callBackType: 'obj', id: code })
        const { branchConfigData, pageAllStoreData, merchantConfigData } = data
        this.getMerchantConfigSuccess(branchConfigData)
        this.getBranchDataSuccess(pageAllStoreData.list)
        this.packProjectData(merchantConfigData)

        this.setState({
            branchConfigData: branchConfigData,
            pageAllStoreData: pageAllStoreData,
            merchantConfigData: merchantConfigData,
            isShowEchart: true
        }, () => {
            getEchantShowState && getEchantShowState(true)
        })
    }

    init = async () => {
        const { code, getEchantShowState } = this.props

        const branchConfigData = await service.listMerchantListConfig({ merchantCode: code })
        this.getMerchantConfigSuccess(branchConfigData)

        const pageAllStoreData = await service.pageBranchStoreList({ merchantCode: code })
        this.getBranchDataSuccess(pageAllStoreData.list)

        const merchantConfigData = await service.getMerchantConfig({ merchantCode: code })
        this.packProjectData(merchantConfigData)

        IndexedDB.set('智控地图', {
            branchConfigData,
            pageAllStoreData,
            merchantConfigData,
        }, code)

        this.setState({
            branchConfigData: branchConfigData,
            pageAllStoreData: pageAllStoreData,
            merchantConfigData: merchantConfigData,
            isShowEchart: true
        }, () => {
            getEchantShowState && getEchantShowState(true)
        })
    }
    getMerchantConfigSuccess = (data) => {
        if (!data) return
        data.map(item => {
            if (item.code === 'chain.amap.geo') {
                const currentMerchantData = JSON.parse(item.value)
                if (!Object.keys(currentMerchantData).length) {
                    this.setState({
                        isEmptyByMap: true
                    })
                } else {
                    const { lat, lng } = currentMerchantData.provincedata ? currentMerchantData.provincedata.center : currentMerchantData.lnglat
                    this.setState({
                        mainStorePoint: [lng, lat],
                        mainStoreProvinceCode: (currentMerchantData.provincedata && currentMerchantData.provincedata.adcode) || (currentMerchantData.provincedata && currentMerchantData.citydata.adcode),
                        mainStoreCityCode: (currentMerchantData.provincedata && currentMerchantData.citydata.adcode) || (currentMerchantData.provincedata && currentMerchantData.provincedata.adcode)
                    })
                }
            }
        })
    }
    // 这里之所以这么奇怪，只要是因为接口返回的字段是在是有点错综复杂，找不到规律，不能怪前端
    getBranchDataSuccess = (data) => {
        if (!data) return
        const tempBranchData = []
        let tempAmapGeo = null
        data.map(item => {
            if (item.amapGeo) {
                tempAmapGeo = item.amapGeo
                const currentData = JSON.parse(item.amapGeo)
                const currentItem =
                    currentData.provincedata
                        ? currentData.provincedata.center
                        : currentData.lnglat
                            ? currentData.lnglat
                            : currentData.citydata
                                ? currentData.citydata.center
                                : [108, 22]

                let tempObj = {
                    value: [currentItem.lng, currentItem.lat],
                    color: this.getRandomColor()
                }
                tempBranchData.push(tempObj)
            }
        })
        this.setState({
            branchData: tempBranchData,
            pointNumber: data.length, // 之前使用只获取分店的接口的话，是需要默认加上1的。这个1🈯️的是重点的数量
            provinceNumber: this.packProvinceNumber(data),
            cityNumber: this.packCityNumber(data),
            hasAmapGeo: tempAmapGeo
        })
    }

    packProjectData = (data) => {
        const currentBusinessData = JSON.parse(data.valueShow).businessScope
        const tempProjectChant = []
        const tempProjectItemData = []
        if (!currentBusinessData || (currentBusinessData !== null && !currentBusinessData.length)) {
            this.setState({
                isEmptyByProject: true,
                status: 'content'
            })
        } else {
            currentBusinessData.map(item => {
                tempProjectChant.push(item.name)
                tempProjectItemData.push(item)
            })

            this.setState({
                projectChant: tempProjectChant,
                projectItemData: tempProjectItemData,
                projectNumber: currentBusinessData.length
            })
        }
    }

    merchantHomePage = (evt) => {
        let merchantCode = util.jsonParse(evt.nativeEvent.data);
        if (merchantCode) {
            //this.openView("GuideRealEstate", { code: merchantCode });
            util.touchRouterWechat(merchantCode, 'home', { code: merchantCode });
        }
    }

    onMessage = (event) => {
        if (!event.nativeEvent || !event.nativeEvent.data) return
        let tempData = JSON.parse(event.nativeEvent.data)
        // console.log(tempData)
        if (tempData.type === 'getHeight') {
            this.setState({
                status: 'content',
                currentHeight: tempData.height
            })
        }

        if (tempData.type === 'navRouter') {
            this.setState({
                status: 'content'
            }, () => {
                this.navOperatingPoint()
            })
        }
    }

    onLoadStart = () => {
        this.setState({
            status: 'loading'
        })
    }

    onLoadEnd = () => {
        this.webview.postMessage('RN向H5发送的消息')
        this.setState({
            status: 'content'
        }, () => {
            this.props.getStatus && this.props.getStatus('content')
        })
    }

    getRandomColor = () => {
        return '#FFE3AB'
    }

    packBranchStoreData = () => {
        const { branchData, mainStorePoint } = this.state
        const branchStorePoint = []
        const branchStoreItem = []
        const fixationPoint = {
            value: mainStorePoint,
            itemStyle: {
                color: this.getRandomColor()
            }
        }
        branchData.map(item => {
            let pointObj = {
                value: item.value,
                itemStyle: {
                    color: item.color
                }
            }
            let itemObj = {
                coords: [
                    mainStorePoint,
                    item.value,
                ],
                lineStyle: {
                    color: item.color
                }
            }
            branchStorePoint.push(pointObj)
            branchStoreItem.push(itemObj)
        })
        branchStorePoint.push(fixationPoint) // 最后一项是固定插入主店的经纬度

        return {
            branchStorePoint, branchStoreItem,
        }
    }

    packProvinceNumber = (data) => {
        const { mainStoreProvinceCode } = this.state
        const tempProvinceData = [mainStoreProvinceCode]
        let currentNumber = 1
        data.map(item => {
            if (item.amapGeo) {
                const currentData = JSON.parse(item.amapGeo)
                const currentItem =
                    currentData.provincedata
                        ? currentData.provincedata.adcode
                        : currentData.citydata
                            ? currentData.citydata.adcode
                            : '0'

                if (!tempProvinceData.includes(currentItem)) {
                    tempProvinceData.push(currentItem)
                    currentNumber++
                }
            }
        })

        return currentNumber
    }

    packCityNumber = (data) => {
        const { mainStoreCityCode } = this.state
        const tempCityData = [mainStoreCityCode]
        let currentNumber = 1
        data.map(item => {
            if (item.amapGeo) {
                const currentData = JSON.parse(item.amapGeo)
                let cityData =
                    currentData.citydata
                        ? currentData.citydata.adcode
                        : currentData.provincedata
                            ? currentData.provincedata.adcode
                            : '0'

                if (!tempCityData.includes(cityData)) {
                    tempCityData.push(cityData)
                    currentNumber++
                }
            }
        })
        return currentNumber
    }

    bootstrapJS() {
        const { provinceNumber, pointNumber, mainStorePoint, projectChant, projectItemData, projectNumber, cityNumber } = this.state
        const pixFont = 1 // 网页字体的系数，暂时默认为1
        const data = {
            navName: '查看更多经营点',
            provinceNumber,
            pointNumber,
            cityNumber,

            mainStorePoint,
            branchStorePoint: this.packBranchStoreData().branchStorePoint,
            branchStoreItem: this.packBranchStoreData().branchStoreItem,

            projectNumber,
            projectChant,
            projectItemData,

            pixFont
        }
        return `init(${JSON.stringify(data)})`
    }

    htmlByUrlConfig = () => {
        let htmlSource =
            Platform.OS === 'ios'
                ? require('../html/tempChart.html')
                : {
                    uri: 'file:///android_asset/tempChart.html' + "?timestamp=" + timestamp
                }
        return htmlSource
    }

    contentView = () => {
        const source = this.htmlByUrlConfig()
        const { isEmptyByMap, isEmptyByProject, projectChant, currentHeight, isShowEchart } = this.state
        if (isEmptyByProject && isEmptyByMap) {
            return <View></View>
        }

        if (isShowEchart) {
            return (
                <View style={{width: Display.w1(343), height: currentHeight + 15}}>
                    <WebView
                        onLoadStart={this.onLoadStart}
                        onLoadEnd={this.onLoadEnd}
                        onMessage={this.onMessage}
                        ref={webview => this.webview = webview}
                        allowFileAccess={true}
                        originWhitelist={['*']}
                        source={source}
                        javaScriptEnabled={true}
                        injectedJavaScript={this.bootstrapJS()}
                        style={[curStyles.mapCard, { height: currentHeight + 15 }]}
                    />
                </View>
            )
        } else {
            return <View style={[curStyles.mapCard, { height: projectChant.length ? currentHeight + 15 : 267 }]}></View>
        }
    }

    MapView = () => {
        const { provinceNumber, pointNumber, cityNumber, hasAmapGeo } = this.state
        if (!hasAmapGeo) return null
        return (
            <TouchableOpacity onPress={this.navOperatingPoint} activeOpacity={0.8}>
                <View style={[styles.line, styles.centerView, curStyles.mapTitle]}>
                    <TextView style={curStyles.defaultFont}>覆盖全国</TextView>
                    <TextView style={curStyles.highLightNumber}>{provinceNumber}</TextView>
                    <TextView style={curStyles.defaultFont}>个省</TextView>
                    <TextView style={curStyles.highLightNumber}>{cityNumber}</TextView>
                    <TextView style={curStyles.defaultFont}>市，遍布</TextView>
                    <TextView style={curStyles.highLightNumber}>{pointNumber}</TextView>
                    <TextView style={curStyles.defaultFont}>个经营点</TextView>
                </View>
                <ImageCache  resizeMode={"cover"} height={Display.w1(241)} width={Display.w1(310)} source={api.toSource('https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/clerkDetail/chartMap.png')} />
            </TouchableOpacity>
        )
    }

    render() {
        return (
            <View style={[curStyles.container, styles.centerView, { marginTop: this.props.marginTop, marginBottom: this.props.marginBottom }]}>
                {this.MapView()}
                {this.contentView()}
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    container: {
        width: Display.w1(343),
        backgroundColor: 'white',
        marginLeft: Display.w1(16),
        marginRight: Display.w1(16),
        borderRadius: Display.w1(12),
        overflow: 'hidden'
    },
    mapCard: {
        width: Display.w1(343),
        borderRadius: Display.w1(12),
    },
    defaultFont: {
        fontSize: util.displayFontSize(14),
        fontWeight: '900',
        color: '#082841'
    },
    highLightNumber: {
        fontSize: util.displayFontSize(20),
        fontWeight: '900',
        color: '#E9CE93'
    },
    mapTitle: {
        paddingTop: Display.w1(12),
    }
})
