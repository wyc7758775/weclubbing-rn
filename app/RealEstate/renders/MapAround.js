import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image, FlatList
} from 'react-native'
import DeviceInfo from "react-native-device-info/deviceinfo";

import constant from "../../core/constant"
import Display from "../../core/Display"
import Map from "../../component/Map"
import { comStyle, defaultFontColor, subFontColor, mainWidth, mainColor } from "../styles/comStyle"
import TextView from "../../component/TextView"
import CTitle from "../component/CTitle"
import NavView from "../../core/NavView"
import press from "../../core/press";
import util from "../../core/util";
const DEFAULT_NAME = ['交通', '餐饮', '学校', '银行', '购物', '医院', '附近楼盘']

export default class MapAround extends NavView {
    _keyExtractor = (item, index) => item.name + 'index' + index + index;
    constructor(props) {
        super(props)
        let { longitude = 116.374328, latitude = 39.908491, tempSurrounding = [], title = '项目地址' } = this.props
        this.state = {
            currentIndex: 0,
            radius: 2000,
            keyValue: tempSurrounding.length > 0 ? tempSurrounding[0] === '交通' ? '公交站' : tempSurrounding[0] : '公交站',
            longitude: longitude,
            latitude: latitude,
            addressArray: [],
            tempSurrounding: !tempSurrounding || tempSurrounding.length === 0 ? DEFAULT_NAME : tempSurrounding, // 当前项目的周边, 如果为空就是全部都显示出来
            title: title,
            currentZoom: DeviceInfo.getModel() === 'iPhone 6' || DeviceInfo.getModel() === 'iPhone 6s' ? 10 : 12
        }
    }
    componentDidMount() {
        this.apiGetAddress()
    }
    componentWillMount() {
    }
    componentWillReceiveProps(nextProps) {
        // console.log(this.props.tempSurrounding)
        if ((this.props.tempSurrounding !== nextProps.tempSurrounding) || (this.props.latitude !== nextProps.latitude) || (this.props.longitude !== nextProps.longitude)) {
            this.setState({
                tempSurrounding: !nextProps.tempSurrounding || nextProps.tempSurrounding.length === 0 ? DEFAULT_NAME : nextProps.tempSurrounding,
                keyValue: nextProps.tempSurrounding[0],
                longitude: nextProps.longitude,
                latitude: nextProps.latitude
            }, () => {
                this.apiGetAddress()
            })
        }

    }
    render() {
        return (
            <View style={[styles.mapCard, comStyle.card]}>
                {this.titleView()}
                {this.mapView()}
                {this.aroundAddressView()}
            </View>
        )
    }

    titleView = () => {
        return (
            <CTitle name={'项目周边'} />
        )
    }
    mapView = () => {
        let { longitude, latitude, title, currentZoom } = this.state
        let data = {
            name: '项目位置',
            addr: title,
            location: {
                lng: longitude,
                lat: latitude
            }
        }
        return (
            <TouchableOpacity activeOpacity={0.8} style={[comStyle.card, { overflow: 'hidden', position: 'relative' }]}>
                <Map.MapView
                    ref={(ref) => { this.MapView = ref }}
                    zoom={currentZoom}
                    center={{ longitude: longitude, latitude: latitude }}
                    marker={{ longitude: longitude, latitude: latitude, title: '' }}
                    width={mainWidth}
                    height={Display.w1(120)}
                />
                {this.navFullMap(data)}
            </TouchableOpacity>
        )
    }
    navFullMap = (data) => {
        return (
            <TouchableOpacity onPress={() => this.navLocationFull(data)} style={[styles.navFullMapButton]}>
                <Image style={styles.fullMapImgBox} source={require('../../img/search.png')}></Image>
            </TouchableOpacity>
        )
    }
    aroundAddressView = () => {
        return (
            <View style={[comStyle.card, styles.contentCard]}>
                {this.menusView()}
                {this.addressListView()}
            </View>
        )
    }
    menusView = () => {
        let { currentIndex, tempSurrounding } = this.state
        const realSurrounding = [
            {
                name: '交通',
                iconDefault: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_bus_gray.png')}></Image>,
                iconActive: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_bus.png')}></Image>,
            }, {
                name: '餐饮',
                iconDefault: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_ranstuarant_gray.png')}></Image>,
                iconActive: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_ranstuarant.png')}></Image>,
            }, {
                name: '学校',
                iconDefault: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_school_gray.png')}></Image>,
                iconActive: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_school.png')}></Image>,
            }, {
                name: '银行',
                iconDefault: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_bank_gray.png')}></Image>,
                iconActive: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_bank.png')}></Image>,
            },
            {
                name: '购物',
                iconDefault: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_shopping_cart_active.png')}></Image>,
                iconActive: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_shopping_cart.png')}></Image>,
            },
            {
                name: '医院',
                iconDefault: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_hospital.png')}></Image>,
                iconActive: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_hospital-blue.png')}></Image>,
            }, {
                name: '附近楼盘',
                iconDefault: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_company.png')}></Image>,
                iconActive: <Image style={styles.imgBox} source={require('../images/aroundMap/icon_company_active.png')}></Image>,
            }
        ]
        let currentRealSurround = []
        for (var i = 0; i < DEFAULT_NAME.length; i++) {
            let tempIndex = tempSurrounding.indexOf(DEFAULT_NAME[i])
            if (tempIndex !== -1) {
                currentRealSurround.push(realSurrounding[i])
            }
        }
        return (
            <View style={[comStyle.flexRow, comStyle.spaceAround]}>
                <FlatList
                    keyExtractor={this._keyExtractor}
                    extraData={this.state}
                    showsHorizontalScrollIndicator={false}
                    horizontal={true}
                    data={currentRealSurround}
                    renderItem={({ item, index }) => this.menusBarItemView(item, index)}
                />
            </View>
        )
    }
    menusBarItemView = (item, index) => {
        let { currentIndex, tempSurrounding } = this.state
        return (
            <TouchableOpacity key={index} style={[comStyle.flexColumnCenter, styles.menusItemBox]} onPress={() => this.switchMenus(item.name, index)}>
                <View style={comStyle.flexRow}>
                    {currentIndex === index ? item.iconActive : item.iconDefault}
                    <TextView style={[styles.nameDefaultFont, currentIndex === index ? styles.nameActiveFont : {}]}>{item.name}</TextView>
                </View>
                <View style={[styles.defaultLine, currentIndex === index ? styles.activeLine : {}]}></View>
            </TouchableOpacity>
        )
    }
    addressListView = () => {
        let { addressArray, keyValue } = this.state
        return (
            <View>
                {
                    addressArray.map((item, index) => {
                        return (
                            <TouchableOpacity onPress={press.onPress(this.navLocationFull, item)} style={[styles.contentBox, { borderBottomWidth: index === 4 ? Display.w1(0) : Display.w1(1) }]} key={index}>
                                <View style={[comStyle.flexRow, comStyle.spaceBetween, styles.nameBox]}>
                                    <TextView style={styles.addressNameFont} numberOfLines={1} >
                                        {item.name}
                                    </TextView>
                                    <TextView style={styles.addressSubFont}>
                                        {item.distance}m
                                    </TextView>
                                </View>
                                <View style={[comStyle.flexRow, styles.pathBox]}>
                                    {
                                        item.pathLine.map((lineItem, lineIndex) => {
                                            return <View style={[comStyle.flexRow, keyValue === '公交站' ? styles.pathLineItem : styles.pathLineItemDefault]} key={lineIndex}>
                                                <TextView style={keyValue === '公交站' ? styles.pathLineItemFont : styles.pathLineItemFontDefault}>
                                                    {lineItem}
                                                </TextView>
                                            </View>
                                        })
                                    }
                                </View>
                            </TouchableOpacity>
                        )
                    })
                }
            </View>
        )
    }
    // apis
    apiGetAddress = () => {
        let { longitude, latitude, keyValue, radius } = this.state
        Map.poiSearchKeyword(longitude, latitude, radius, keyValue)
            .then((resp) => {
                console.log(resp)
                if (resp.data) {
                    let addressArray = this.filterInfo(resp.data)
                    this.setState({
                        addressArray: addressArray
                    })
                }
            })
            .catch((err) => {
            })
    }
    filterInfo = (info) => {
        let tempAddress = []
        info.map(item => {
            let tempObj = {
                name: item.name,
                distance: item._distance,
                pathLine: item.address ? item.address.split(',') : [],
                location: item.location
            }
            tempAddress.push(tempObj)
        })
        return tempAddress
    }
    // data active
    switchMenus = (name, index) => {
        this.setState({
            currentIndex: index,
            keyValue: name === '交通' ? '公交站' : name
        }, () => {
            this.apiGetAddress()
        })
    }
    // routers
    navLocationFull = (item) => {
        // return
        const { location, name, addr } = item
        this.openView('LocationFullScreen', { location: { lng: location.lng, lat: location.lat, addr: addr ? addr : name, name: name } })
    }
}


const styles = StyleSheet.create({
    navFullMapButton: {
        position: 'absolute',
        top: Display.w1(5),
        right: Display.w1(8)
    },
    fullMapImgBox: {
        width: Display.w1(20),
        height: Display.w1(20),
    },
    contentCard: {
        backgroundColor: 'white',
        padding: Display.w1(16),
        marginTop: Display.w1(8)
    },
    defaultLine: {
        height: Display.w1(2),
        width: Display.w1(15),
        borderRadius: Display.w1(1),
        backgroundColor: 'white',
        marginTop: Display.w1(6)
    },
    activeLine: {
        backgroundColor: mainColor
    },
    menusItemBox: {
        width: Display.w1(80),
        height: Display.w1(40)
    },
    imgBox: {
        width: Display.w1(12),
        height: Display.w1(12),
        marginRight: Display.w1(4)
    },

    nameDefaultFont: {
        fontSize: util.displayFontSizeLock(14),
        color: defaultFontColor
    },
    nameActiveFont: {
        color: mainColor
    },
    contentBox: {
        borderBottomWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: '#EEEEEE',
        paddingVertical: Display.w1(10)
    },
    nameBox: {
        marginBottom: Display.w1(4)
    },
    addressNameFont: {
        fontSize: util.displayFontSizeLock(16),
        color: defaultFontColor,
        width: Display.w1(200)
    },
    addressSubFont: {
        fontSize: util.displayFontSizeLock(12),
        color: subFontColor
    },
    pathBox: {
        width: Display.w1(250),
        overflow: 'hidden',
        flexWrap: 'wrap'
    },
    pathLineItem: {
        marginRight: Display.w1(5),
        borderRadius: Display.w1(10),
        borderWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: mainColor,
        paddingVertical: Display.w1(2),
        paddingLeft: Display.w1(3),
        paddingRight: Display.w1(3),
        marginBottom: Display.w1(3)
    },
    pathLineItemDefault: {
        marginRight: Display.w1(5),
        paddingVertical: Display.w1(2),
        paddingLeft: Display.w1(3),
        paddingRight: Display.w1(3)
    },
    pathLineItemFont: {
        fontSize: util.displayFontSizeLock(10),
        color: mainColor
    },
    pathLineItemFontDefault: {
        fontSize: util.displayFontSizeLock(10),
        color: subFontColor
    }
})
