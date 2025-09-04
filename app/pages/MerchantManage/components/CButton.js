import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../../core/Display"
import press from "../../../core/press";
import styles from "../../../core/styles";
import pageStyles from "../styles";
import TextView from "../../../component/TextView";


export default class CButton extends Component {
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        name: '名称',
        type: 'default'
    }

    props: {
        name: PropTypes.string,
        onPress: () => void,
        type: PropTypes.string // plain - 朴素类型
    }

    render() {
        const { name, onPress, type } = this.props
        return (
            <TouchableOpacity style={[styles.centerView, pageStyles.buttonBox,
                type === 'default' ? curStyles.relateButtonBox: curStyles.draftButtonBox]}  onPress={press.onPress(onPress)}>
                <TextView style={[ type === 'default' ? curStyles.relateButtonFont: curStyles.draftButtonFont]}>{ name }</TextView>
            </TouchableOpacity>
        )
    }
}
const mainColor = '#5ABDFF'
const curStyles = StyleSheet.create({
    box: {
        height: Display.w1(45),
        paddingHorizontal: Display.w1(15),
        justifyContent: 'space-between'
    },
    titleFont: {
        fontSize: 16, color: '#323232'
    },
    relateButtonBox: {
        backgroundColor: mainColor,
        flex: 2
    },
    draftButtonBox: {
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: mainColor,
        flex: 1.5
    },
    relateButtonFont: {fontSize: 16, color: '#ffffff', fontWeight: '600'},
    draftButtonFont: {
        fontSize: 16, color: mainColor, fontWeight: '600'
    },
})
