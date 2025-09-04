import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image, ScrollView
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../component/TextView"
import {comStyle, defaultFontColor, subFontColor} from "../styles/comStyle"
import Display from "../../core/Display"
import NavView from "../../core/NavView"
import { ProjectDetailData } from '../assets/contant'
import TitleBar from "../../component/TitleBar";
import NomalEmpty from "../../empty/NomalEmpty";


export default class ProjectDetail extends NavView {
    constructor(props) {
        super(props)

        this.state = {
            ProjectDetailData: {},
            data: [],
            islongding: false
        }
    }

    componentDidMount() {
        this.fitterInfo()
    }

    fitterInfo = () => {
        const { orderRealEstateAttach } = this.props.navigation.state.params
        console.log(orderRealEstateAttach)
        let tempData = []
        orderRealEstateAttach.estateExpandModules.map(item => {
            let tempObj = {
                name: item.title,
                data: item.entry
            }
            tempData.push(tempObj)
        })
        // if (tempData.length !== 0) {
        //     tempData[0].data.push(
        //         {
        //             title: '建筑面积',
        //             details: orderRealEstateAttach.buildingArea ? orderRealEstateAttach.buildingArea: '暂无'
        //         }
        //     )
        // }
        this.setState({
            data: tempData,
            islongding: true
        })
    }
    render() {
        const { data, islongding } = this.state
        return (
            <View style={comStyle.container}>
                <TitleBar leftView={this.getBackView()} titleView={'项目详情'}/>
                <ScrollView style={comStyle.container}>
                    {
                        data.map((item, index) => {
                            return this.renderItemView(item, index)
                        })
                    }
                    {
                        data.length === 0 && islongding?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                    }
                </ScrollView>
            </View>
        )
    }

    renderItemView = (item, index) => {
        let { name, data } = item
        return (
            <View style={[styles.itemCard]} key={index}>
                <View style={[styles.titleBox]}>
                    <TextView style={styles.titleFont}>
                        { name }
                    </TextView>
                </View>
                <View style={[styles.contentBox]}>
                    {
                        data.map((item, index) => {
                            return this.inputItemView(item, index)
                        })
                    }
                </View>
            </View>
        )
    }
    inputItemView = (item, index) => {
        const { title, details } = item
        return (
            <View style={[comStyle.flexRow, styles.inputBox]} key={index}>
                <TextView style={[styles.inputFont]}>
                    { title }
                </TextView>
                <TextView style={[styles.valueFont]}>
                    {details }
                </TextView>
            </View>
        )
    }
    lineView = () => {
        return (
            <View style={[styles.lineBox]}>
            </View>
        )
    }
}

const styles = StyleSheet.create({
    itemCard: {
        padding: Display.w1(16),
        backgroundColor: '#ffffff',
        marginBottom: Display.w1(10)
    },
    lineBox: {
        width: '100%',
        height: Display.w1(5),
        backgroundColor: subFontColor
    },
    titleBox: {
        marginBottom: Display.w1(10)
    },
    titleFont: {
        fontSize: 14,
        fontWeight: 'bold',
        color: 'black'
    },
    inputBox: {
        marginTop: Display.w1(5),
        marginBottom: Display.w1(5)
    },
    inputFont: {
        fontSize: 12,
        color: subFontColor,
        width: Display.w1(56)
    },
    valueFont: {
        fontSize: 12,
        color: defaultFontColor,
        width: Display.w1(250)
    }
})
