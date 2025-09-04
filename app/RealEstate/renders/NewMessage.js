import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../component/TextView"
import {comStyle, defaultFontColor, subFontColor} from "../styles/comStyle"
import Display from "../../core/Display"
import CTitle from "../component/CTitle";
import api from "../../core/api";
import NavView from "../../core/NavView";


export default class NewMessage extends NavView {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        name: '名称',
    }

    props: {
        name: PropTypes.string,
        subName: PropTypes.string,
        onRouter: () => void
    }


    render() {
        const { name, subName, onRouter  } = this.props
        return (
            <View style={[comStyle.card]}>
                { this.titleView() }
                { this.renderContentView() }
            </View>
        )
    }
    titleView = () => {
        return (
            <View>
                <CTitle name={'最新资讯'} onRouter={this.navMorFolderIndex} subName={''}/>
            </View>
        )
    }
    renderContentView = () => {
        return (
            <View></View>
        )
    }
}

const styles = StyleSheet.create({

})
