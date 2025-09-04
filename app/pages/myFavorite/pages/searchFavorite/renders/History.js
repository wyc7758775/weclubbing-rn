import React, { Component }  from 'react'
import {
    View, TouchableOpacity, Image, ScrollView, StyleSheet
} from 'react-native'

import TextView from "../../../../../component/TextView"
import comStyles from "../../../../../core/styles"
import Display from "../../../../../core/Display"
import api from "../../../../../core/api"
import util from "../../../../../core/util";

export default class History extends Component{
    constructor(props) {
        super(props)
    }

    render() {
        return (
            <View style={curStyle.container}>
                {
                    this.titleView()
                }
                {
                    this.listView()
                }
            </View>
        )
    }
    titleView = () => {
        return (
            <View style={[comStyles.line, comStyles.between, comStyles.middle]}>
                <TextView style={curStyle.titleFont}>搜索历史</TextView>
                <TouchableOpacity onPress={() => this.clear()}>
                    <TextView style={curStyle.clearFont}>
                        清空
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }
    listView = () => {
        const array = api.d.favoriteSearchRecords
        return (
            <ScrollView style={[comStyles.flex, curStyle.listBox]}>
                {
                    array.map((item, index) => {
                        return this.itemView(item, index)
                    })
                }
            </ScrollView>
        )
    }
    itemView = (item, index) => {
        return (
             <TouchableOpacity key={index} style={[comStyles.line, comStyles.middle, curStyle.itemBox]} onPress={() => this.changeItemValue(item)}>
                <Image source={require('../../../../../img/search.png')} style={[curStyle.iconBox]} />
                <TextView style={[curStyle.itemFont]}>
                    {item}
                </TextView>
            </TouchableOpacity>
        )
    }

    changeItemValue = (item) => {
        const { getHistoryValue } = this.props
        getHistoryValue(item)
    }

    clear = () => {
        api.save('favoriteSearchRecords',[], (error) =>{
            this.setState({list:[]})
        })
    }

}
const curStyle = StyleSheet.create({
    container: {
        paddingHorizontal: Display.w1(16),
        marginTop: Display.w1(60),
        flex: 1
    },
    iconBox: {
        width: Display.w1(16), height: Display.w1(16),
        marginRight: Display.w1(9),
        tintColor: '#808080'
    },
    listBox: {
        marginTop: Display.w1(19)
    },
    itemFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#525558'
    },
    titleFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#525558'
    },
    clearFont: {
        fontSize: util.displayFontSizeLock(12),
        color: global_mainColor.mainColor
    },
    itemBox: {
        marginBottom: Display.w1(8)
    }
})
