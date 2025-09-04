import React, { Component } from 'react'
import {
    View, Text, StyleSheet, Image, TouchableOpacity, DeviceEventEmitter
} from 'react-native'
import PropTypes from 'prop-types'
import {BorderRadius, comStyle, defaultFontColor, mainColor, MarginTop, subFontColor} from "../../../styles/comStyle"
import TextView from "../../../../component/TextView"
import Display from "../../../../core/Display"
import { numberToTenThousand } from '../../../assets/util'
import ArrowRight from "../../../../component/ArrowRight";


export default class ProjectDetail extends Component {
    constructor(props) {
        super(props)
    }

    props: {
        navRouter: () => void,
        data: PropTypes.object
    }

    render() {
        return (
            <View>
                { this.titleView() }
                { this.renderContentView() }
            </View>
        )
    }
    titleView = () => {
        return (
            <View style={[comStyle.flexRow, styles.lineCard]}>
                <View style={styles.lineBox}/>
                <TextView style={{fontSize: 16, color: defaultFontColor}}>
                    项目详情
                </TextView>
                <View style={styles.lineBox}/>
            </View>
        )
    }
    renderContentView = () => {
        const { navRouter, data } = this.props
        let realEstateItem =  data.product ? data.product.orderRealEstateAttach: data
        let name = realEstateItem.title
        let tags  = realEstateItem.estateTags
        let price =  numberToTenThousand(realEstateItem.price)
        let address = realEstateItem.address
        let estateStatus = realEstateItem.estateStatus === 1 ? '在售': '待售'
        let sellingPriceType = realEstateItem.sellingPriceType === 1? '具体价格': realEstateItem.sellingPriceType === 2? '首付': '面议'
        return (
            <View style={styles.contentCard}>
                {/* 项目名称 */}
                <View style={[comStyle.flexRow]}>
                    <TextView style={styles.titleNameFont}>
                        { name }
                    </TextView>
                    <View style={styles.statusBox}>
                        <TextView style={styles.statusFont}>{estateStatus}</TextView>
                    </View>
                </View>
                 {/* 项目标签 */}
                 <View style={[comStyle.flexRow, styles.tagCard]}>
                    {
                        tags.map((item, index) => {
                            return this.tagView(item, index)
                        })
                    }
                </View>
                {/* 项目价格 */}
                <View style={[comStyle.flexRow, styles.proPriceCard]}>
                    <View style={styles.proPriceName}>
                        <TextView style={styles.proPriceNameFont}>{ sellingPriceType }</TextView>
                    </View>
                    {
                        sellingPriceType === '面议'? null:
                            <View style={comStyle.flexRow}>
                                <TextView style={styles.proPriceValue}>¥{price}</TextView>
                                <TextView style={styles.proPriveSubFont}>起</TextView>
                            </View>
                    }
                </View>
                {/* 地址 */}
                <TouchableOpacity style={[styles.addressBox, comStyle.spaceBetween]} onPress={() => this.navProjectFullMap(data)}>
                    <View style={[comStyle.flexRow]}>
                        <Image style={styles.addressImgBox} source={require('../../../../img/icon/location.png')}></Image>
                        <TextView style={styles.addressInput}>
                            { address }
                        </TextView>
                    </View>
                    <ArrowRight/>
                </TouchableOpacity>
                {/* 查看项目 */}
                <View style={comStyle.flexColumnCenter}>
                    <TouchableOpacity style={styles.buttonBox} onPress={() => navRouter()}>
                        <TextView style={styles.buttonFont}>查看更多</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
    tagView = (item, index) => {
        return (
            <View key={index} style={styles.tagBox}>
                <TextView style={styles.tagFont}>{ item.tag }</TextView>
            </View>
        )
    }
    // routers
    navProjectDetail = () => {
        this.props.navProjectDetail
    }
    navProjectFullMap = (data) => {
        const currentLocation = {
            lat: data.product? Number(data.product.orderRealEstateAttach.lat): Number(data.lat),
            lng: data.product? Number(data.product.orderRealEstateAttach.lng): Number(data.lng),
            adress: data.product? data.product.orderRealEstateAttach.address: data.address
        }
        this.props.navProjectFullMap(currentLocation)
    }
}


const styles = StyleSheet.create({
    lineCard: {
        justifyContent: 'center',
        height: Display.w1(56)
    },
    lineBox: {
        marginRight: Display.w1(8),
        marginLeft: Display.w1(8),
        height: Display.w1(1),
        backgroundColor: '#D8D8D8',
        width: Display.w1(48)
    },
    contentCard: {
        paddingTop: Display.w1(24),
        paddingBottom: Display.w1(24),
        paddingHorizontal: Display.w1(16),
        backgroundColor: 'white',
        borderRadius: BorderRadius
    },

    titleNameFont: {
        fontSize: 18,
        color: defaultFontColor,
        fontWeight: '600',
    },
    tagCard: {
        flexWrap: 'wrap',
        marginTop: Display.w1(16),
        marginBottom: Display.w1(16)
    },
    tagBox: {
        backgroundColor: 'rgb(245, 250, 245)',
        paddingHorizontal: Display.w1(5),
        paddingVertical: Display.w1(2),
        borderRadius: Display.w1(20),
        marginRight: Display.w1(8),
        marginBottom: Display.w1(8)
    },
    tagFont: {
        fontSize: 10,
        color: subFontColor
    },
    statusBox: {
        backgroundColor: '#fff8f2',
        marginLeft: Display.w1(14)
    },
    statusFont: {
        fontSize: 10,
        color: '#FF6F00'
    },
    addressBox: {
        flexDirection: 'row',
        alignItems: 'center',
        height: Display.w1(40)
    },
    addressImgBox: {
        width:Display.w1(14),
        height:Display.w1(14),
        marginRight: Display.w1(5)
    },
    addressInput: {
        fontSize: 14,
        color: defaultFontColor,
        lineHeight: Display.w1(22)
    },
    buttonBox: {
        marginTop: Display.w1(16),
        backgroundColor: '#5ABDFF',
        width: Display.w1(343),
        height: Display.w1(32),
        borderRadius: Display.w1(16)
    },
    buttonFont: {
        color: 'white',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: Display.w1(32)
    },
    proPriceCard: {
        marginBottom: Display.w1(14)
    },
    proPriceName: {
        backgroundColor: mainColor,
        paddingHorizontal: Display.w1(5),
        paddingVertical: Display.w1(2),
        borderRadius: Display.w1(20),
        marginRight: Display.w1(8)
    },
    proPriceNameFont: {
        fontSize: 12,
        color: '#fff'
    },
    proPriceValue: {
        color: '#FF3B30',
        fontSize: 18
    },
    proPriveSubFont: {
        fontSize: 10,
        marginTop: Display.w1(4),
        color: defaultFontColor
    }
})
