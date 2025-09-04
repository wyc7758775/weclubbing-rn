import React, { Component } from 'react'
import PropTypes from 'prop-types'
import {
    View, TouchableOpacity, FlatList, ImageBackground, Image, StyleSheet
} from 'react-native'
import TextView from "../../component/TextView";
import Display from "../../core/Display";
import {comStyle} from "../styles/comStyle";
import api from "../../core/api";

export default class CHorizontalSwiper extends Component {
    _keyExtractor = (item, index) => item.name + 'index' + index + index
    constructor(props) {
        super(props)
        this.state = {
            currentIndex: 0
        }
    }
    static defaultProps = {
        data: []
    }
    props: {
        data: PropTypes.array,
        handleSwitch: () => void
    }

    render() {
        return (
            <View style={[comStyle.card]}>
                { this.renderContentView() }
            </View>
        )
    }
    renderContentView  = () => {
        const { data } = this.props
        return (
            <View>
                <FlatList
                    keyExtractor={this._keyExtractor}
                    showsHorizontalScrollIndicator={false}
                    extraData={this.state}
                    horizontal={true}
                    data={data}
                    renderItem={({ item, index }) => this.renderItem(item, index) }
                />
            </View>
        )
    }
    renderItem = (item, index) => {
        let { currentIndex } = this.state
        return (
            <TouchableOpacity style={[styles.itemBox, this.state.currentIndex === index? styles.itemBoxActive: styles.itemBoxDefault]} key={index} onPress={() => this.handleSwitch(index)}>
                <ImageBackground style={[styles.itemBox, this.state.currentIndex === index? styles.itemBoxActive: styles.itemBoxDefault]}
                                 resizeMode='cover'
                                 source={api.toSource(item.url)}>
                    {
                        this.state.currentIndex === index? null:
                            <TextView style={[ styles.fontName ]}>{ item.name ? item.name: item? item: '' }</TextView>
                    }

                </ImageBackground>
            </TouchableOpacity>
        )
    }
    // data active
    handleSwitch = (index) => {
        this.setState({
            currentIndex: index
        }, () => {
            console.log(this.state.currentIndex)
            this.props.handleSwitch(index)
        })

    }
}

export const styles = StyleSheet.create({
    renderItemBox: {
    },
    itemBox: {
        width: Display.w1(64),
        height: Display.w1(46),
        borderRadius: Display.w1(8),
        overflow: 'hidden',
        marginRight: Display.w1(16),
    },
    itemBoxDefault: {
        marginTop: Display.w1(9)
    },
    itemBoxActive: {
        width: Display.w1(80),
        height: Display.w1(58),
    },
    fontName: {
        color: 'white',
        fontSize: 10,
        lineHeight: Display.w1(60),
        textAlign: 'center',
        width: Display.w1(58),
        marginLeft: Display.w1(3)
    }
})
