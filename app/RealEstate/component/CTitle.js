import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../component/TextView"
import {comStyle, defaultFontColor, subFontColor} from "../styles/comStyle"
import Display from "../../core/Display"


export default class CTitle extends Component {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        name: '名称',
        subName: ''
    }

    props: {
        name: PropTypes.string,
        subName: PropTypes.string,
        onRouter: () => void
    }


    render() {
        const { name, subName, onRouter  } = this.props
        return (
            <View style={[comStyle.flexRow, comStyle.spaceBetween, styles.titelCard, comStyle.card]}>
                <View>
                    <TextView style={styles.nameFont}>
                        { name }
                    </TextView>
                </View>
                {
                    subName? <TouchableOpacity onPress={() => onRouter()}>
                        <TextView style={styles.subName}>{ subName }</TextView>
                    </TouchableOpacity>: null
                }

            </View>
        )
    }
}

const styles = StyleSheet.create({
    titelCard: {
        paddingVertical: Display.w1(16),
        marginTop: Display.w1(16)
    },
    nameFont: {
        fontSize: 16,
        color: defaultFontColor
    },
    subName: {
        fontSize: 11,
        color: subFontColor
    }
})
