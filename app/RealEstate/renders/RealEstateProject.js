import React, { Component } from 'react'
import {
    View, Text, StyleSheet, Image, DeviceEventEmitter, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types'

import Display from "../../core/Display"

import CTitle from "../component/CTitle"
import CHorizontalSwiper from "../component/CHorizontalSwiper"
import NavView from "../../core/NavView"
import TextView from "../../component/TextView"
import {numberToTenThousand, fillerProjectArray, arrayByFillerString} from "../assets/util"
import {
    BorderRadius,
    comStyle,
    defaultFontColor,
    mainColor,
    mainWidth,
    MarginTop,
    subFontColor
} from "../styles/comStyle"
import api from "../../core/api";
import { getProjectDetail, eventStorePage, getProjectList, getSurrounding } from '../../core/api/RealEstate'
import MapAround from "./MapAround"
import ButtonGoodDetail from "../renders/ButtonGoodDetail"

export default class RealEstateProject extends NavView {
    constructor(props) {
        super(props)
        const { code, isChannel } = this.props
        this.state = {
            ProductData: {},
            menusData: [],
            contentArray: [],
            longitude:  116.374328,
            latitude: 39.908491,
            tempSurrounding: [],
            code: code,
            isChannel,
            currentEstateProjectIndex: 0
        }
    }

    componentWillMount() {
        this.apiGetProjectList()
    }
    render() {
        return (
            <View>
                { this.mainview() }
            </View>
        )
    }
    mainview = () => {
        const { menusData } = this.state
        if (menusData.length !== 0) {
            return (
                <React.Fragment>
                    { this.titleView() }
                    { this.projectArrayView() }
                    { this.projectInfoView() }
                    { this.state.tempSurrounding.length !== 0? this.projectMapView(): null }
                    {/* 跳转房产商品详情 */}
                    <ButtonGoodDetail navRouter={this.navGoodDetail}/>
                </React.Fragment>
            )
        }

    }
    titleView = () => {
        const { name = '房产项目', subName = '更多项目', navMoreProject = this.navMoreProject } = {}
        return (
            <View>
                <CTitle name={name} subName={subName} onRouter={navMoreProject}/>
            </View>
        )
    }
    // 1. 轮播图
    projectArrayView = () => {
        const { menusData } = this.state
        return (
            <View style={{height: Display.w1(58)}}>
                <CHorizontalSwiper data={menusData} handleSwitch={this.handleSwitch}/>
            </View>
        )
    }
    // 2. 对应的项目简详
    projectInfoView = () => {
        const { name, minProPrice, type, area, roomArea, address, entry = null, sellingPriceType, preType, preUnitDesc, lat, lng } = this.state.ProductData
        if (!entry) return
        let extentArray = [
            {
                title: '类型',
                details: preType
            },{
                title: '建筑面积',
                details: area + '㎡'
            },{
                title: '户型',
                details: preUnitDesc
            }, {
                title: 'img',
                details: address,
                lat: lat,
                lng: lng,
            }]
        let formArray = [...extentArray ]
        let sellingPriceTypeString = sellingPriceType === 1? '具体价格': sellingPriceType === 2? '首付': '面议'
        return (
            <View style={[styles.infoBox]}>
                <View>
                    <TextView style={styles.titleFont}>{ name }</TextView>
                </View>
                <View style={[comStyle.flexRow, styles.preiceBox]}>
                    <View style={styles.priceNameBox}>
                        <TextView style={styles.priceNameFont}>
                            {sellingPriceTypeString}
                        </TextView>
                    </View>
                    {
                        minProPrice?
                            <View style={comStyle.flexRow}>
                                <TextView style={styles.priceValueFont}>
                                    ¥{ numberToTenThousand(minProPrice) }
                                </TextView>
                                <TextView style={styles.priceValueSub}>
                                    起
                                </TextView>
                            </View>: null
                    }
                </View>
                <View style={[comStyle.flexRow, comStyle.spaceBetween,{flexWrap: 'wrap'}]}>
                    {
                        formArray.map((item, index) => {
                            return this.infoItem(item, index)
                        })
                    }
                </View>
            </View>
        )
    }
    infoItem = (item, index) => {
        return (
            <TouchableOpacity onPress={() => this.navFullMap(item)} key={index} style={[ comStyle.flexRow, styles.infoCard, item.title === 'img'? styles.infoIsImg: {}, { marginBottom: Display.w1(10) }]}>
                {
                    item.title === 'img'?
                        <View style={styles.valueBox}>
                            <Image resizeMode={'contain'} style={{width:Display.w1(14),height:Display.w1(14)}} source={require('../../img/icon/location.png')}></Image>
                        </View>:
                        <View style={[styles.valueBox, styles.infoItemTitle]}>
                            <TextView style={styles.nameFont}>{ item.title }</TextView>
                        </View>
                }
                <View>
                    <TextView style={[styles.valueFont, styles.detailBox]}>
                        { item.details }
                    </TextView>
                </View>
            </TouchableOpacity>
        )
    }
    // 3. 项目周边
    projectMapView= () => {
        let { tempSurrounding,  longitude, latitude } = this.state
         let { address } = this.state.ProductData
        return (
            <MapAround title={address} tempSurrounding={tempSurrounding} longitude={longitude} latitude={latitude}/>
        )
    }
    // apis
    apiGetProjectList = () => {
        let params = {
            index: 1,
            limit: 5,
            storeCode: this.state.code // '2041725872569108174'
        }
        getProjectList(params, (status, resultCode, message, data) => {
            // console.log('项目列表', data)
            if (data && data.list && data.list.length) {
                let flitterData = fillerProjectArray(data.list)
                let tempSurrounding = arrayByFillerString(data.list[0].orderRealEstateAttach.estateSurroundingInfos[0].title)
                this.setState({
                    menusData: flitterData.menus,
                    contentArray: flitterData.content,
                    ProductData: flitterData.content[0],
                    tempSurrounding: tempSurrounding,
                    latitude: Number(flitterData.content[0].lat),
                    longitude: Number(flitterData.content[0].lng)
                })
            }
        },  (status, resultCode, message, data) => {
            console.log(message)
        })
    }
    apiGetSurrounding = ({ id }) => {
        let params = {
            id:  id
        }
        getSurrounding(params, (status, resultCode, message, data) => {
            // console.log('周边设施：', data)
            let tempSurrounding = arrayByFillerString(data.title)
            if (data) {
                this.setState({
                    tempSurrounding:  tempSurrounding, // JSON.parse(data.title),
                })
            }
        }, (status, resultCode, message, data) => {
            console.log(message)
        })
    }
    // data active

    handleSwitch = (e) => {
        if (this.state.currentEstateProjectIndex === e) {
            this.navGoodDetail()
            return
        }
        let { contentArray } = this.state
        if ( contentArray.length === 0 ) return
        this.setState({
            ProductData: contentArray[e],
            latitude: Number(contentArray[e].lat),
            longitude: Number(contentArray[e].lng),
            currentEstateProjectIndex: e
        }, () => {
            this.apiGetSurrounding({
                id: contentArray[e].aroundId,
                latitude: Number(contentArray[e].lat),
                longitude: Number(contentArray[e].lng),
            })
        })
    }
    // routers
    navGoodDetail = () => {
        const { ProductData, currentGoodIndex } = this.state
        if (!ProductData) return
        const { typeCode, eventCode } = ProductData
        let options = {
            eventCode: eventCode,
            typeCode: typeCode
        }
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'RealEstateGoodDetail', options: options})
    }
    navMoreProject = () => {
        const { code , ProductData, isChannel } = this.state
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProjectListPage', options: { code: code, ProductData: ProductData, isChannel: isChannel }})
    }
    navFullMap = (item) => {
        if (item.title !== 'img') return
        const { lng, lat, details } = item
        this.openView('LocationFullScreen',{location:{lng: Number(lng), lat: Number(lat), addr: details, name: details}})
    }
}

export const styles = StyleSheet.create({
    priceNameBox: {
        paddingHorizontal: Display.w1(4),
        borderRadius: Display.w1(10),
        backgroundColor: mainColor,
        paddingTop: Display.w1(2),
        paddingBottom: Display.w1(2),
        marginRight: Display.w1(10)
    },

    priceNameFont: {
        fontSize: 12,
        color: 'white',
        textAlign: 'center'
    },
    priceValueFont: {
        fontSize: 18,
        color: '#FF3B30'
    },
    priceValueSub: {
        fontSize: 10,
        color: defaultFontColor,
        marginTop: Display.w1(4)
    },
    titleFont: {
        fontSize: 14,
        color: defaultFontColor,
        fontWeight: '500'
    },
    preiceBox: {
        marginTop: Display.w1(10),
        marginBottom: Display.w1(10),
        marginRight: Display.w1(3)
    },
    infoCard: {
        marginRight: Display.w1(16)
    },
    infoIsImg: {
        width: Display.w1(343)
    },
    valueBox: {
        marginRight: Display.w1(8)
    },
    infoItemTitle: {
        minWidth: 60,
    },
    nameFont: {
        fontSize: 14,
        color: subFontColor,
    },
    valueFont: {
        fontSize: 14,
        color: defaultFontColor
    },
    detailBox: {
        maxWidth: Display.w1(220)
    },
    infoBox: {
        width: mainWidth,
        padding: Display.w1(16),
        backgroundColor: 'white',
        borderRadius: BorderRadius,
        marginTop: Display.w1(10)
    },
})

