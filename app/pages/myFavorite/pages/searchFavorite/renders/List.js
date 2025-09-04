import React, { Component }  from 'react'
import {
    View, StyleSheet
} from 'react-native'
import MyFavorite from '../../../myFavorite'
import NavView from "../../../../../core/NavView"
import Display from "../../../../../core/Display"
import CLargeList from "../../../../../component/LargeList"
import Item from "../../../renders/Item";

export default class List extends NavView{
    constructor(props) {
        super(props)
    }

    render() {
        return (
            <View></View>
        )
    }
}
const curStyle = StyleSheet.create({
    itemCard: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    }
})
