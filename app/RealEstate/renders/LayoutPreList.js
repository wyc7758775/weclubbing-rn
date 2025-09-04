import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image, FlatList
} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../core/Display"
import {LayoutPreData} from "../assets/contant";
import TextView from "../../component/TextView";
import api from "../../core/api";
import {BorderRadius, comStyle, defaultFontColor, mainWidth, MarginTop} from "../styles/comStyle";
import util from "../../core/util";


export default class LayoutPreList extends Component {
    _keyExtractor = (item, index) => item.id + 'index' + index + index;
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        name: '户型',
        BackgroundColor: '#ffffff'
    }

    props: {
        data: PropTypes.object,
        onRouter: () => void,
        name: PropTypes.string,
        BackgroundColor: PropTypes.string
    }
    render() {
        const { BackgroundColor, CardWidth } = this.props
        return (
            <View style={[comStyle.container, styles.card, {backgroundColor: BackgroundColor , width: CardWidth}]}>
                { this.titleView() }
                { this.contentView() }
            </View>
        )
    }
    titleView = () => {
        const { name } = this.props
        return (
            <View>
                <TextView style={styles.titleFont}>
                    { name }
                </TextView>
            </View>
        )
    }
    contentView = () => {
        let { data } = this.props
        let realArray = []
        console.log('户型列表ITEM的DAta：', data)
        data.map(item => {
            let numSellingPriceType = Number(item.sellingPriceType)
            let price = numSellingPriceType === 1 ? `¥${item.price}起`: numSellingPriceType === 2? `¥${item.price}起`: '咨询价格'
            let obj = {
                value: item.unitStructure + item.buildingArea + '㎡',
                url: item.medias && item.medias.length > 0 ? item.medias[0].type === 'image'?  item.medias[0].url: item.medias[1]? item.medias[1].url: '' : item.coverImg? item.coverImg: '',
                price: price
            }
            realArray.push(obj)
        })
        return (
            <View style={[comStyle.flexRow]}>
                <FlatList
                    keyExtractor={this._keyExtractor}
                    extraData={this.state}
                    showsHorizontalScrollIndicator={false}
                    horizontal={true}
                    data={realArray}
                    renderItem={({ item, index }) => this.itemView(item, index) }
                />
            </View>
        )
    }
    itemView = (item, index) => {
        const { onRouter, data } = this.props
        return (
            <TouchableOpacity style={[comStyle.flexColumnCenter, comStyle.container, styles.itemBox]} key={index} onPress={() => onRouter(data[index])}>
                <View style={styles.imgCard}>
                    <Image style={styles.imgBox} source={api.toSource(item.url)}/>
                </View>
                <TextView style={styles.nameFont}>{ item.value }</TextView>
                <TextView style={styles.subFont}> { item.price } </TextView>
            </TouchableOpacity>
        )
    }
}
const styles = StyleSheet.create({
    card: {
        borderRadius: BorderRadius,
        paddingHorizontal: Display.w1(16),
        paddingTop: Display.w1(24),
        paddingBottom: Display.w1(16),
        marginTop: Display.w1(16),
        marginBottom: Display.w1(16),
    },
    titleFont: {
        fontSize: util.displayFontSizeLock(16),
        color: defaultFontColor,
        marginBottom: Display.w1(12)
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(12),
        color: '#37424D',
        marginTop: Display.w1(8),
        marginBottom: Display.w1(4)
    },
    subFont: {
        fontSize:util.displayFontSizeLock(11),
        color: '#A0A0A0'
    },
    imgCard: {
        width: Display.w1(92),
        height: Display.w1(92),
        borderRadius: Display.w1(2),
        borderWidth: Display.w1(1),
        borderStyle: 'dotted',
        borderColor: '#A0A0A0',
        overflow: 'hidden'
    },
    imgBox: {
        width: Display.w1(90),
        height: Display.w1(90),
        borderRadius: Display.w1(2)
    },
    itemBox: {
        backgroundColor: 'white',
        margin: Display.w1(4),
        padding: Display.w1(8),
        borderRadius: Display.w1(8)
    }
})
