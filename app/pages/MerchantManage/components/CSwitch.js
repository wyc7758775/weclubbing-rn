import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../../core/Display"
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import MySwtich from "../../../component/MySwtich";


export default class CarroSelect extends Component {
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        name: '名称',
        value: 0,
    }

    props: {
        name: PropTypes.string,
        value: PropTypes.num,
        onCheckChangeListener: () => void,
    }

    titleView = () => {
        const { name } = this.props
        return (
            <TextView style={curStyles.titleFont}>{ name }</TextView>
        )
    }
    switchView = () => {
        const { value, onCheckChangeListener } = this.props
        return (
            <MySwtich
                checkedColor={global_mainColor.mainColor}
                unCheckColor={'#c7c7c7'}
                buttonWidth={Display.w1(48)}
                buttonHeight={Display.w1(14) * 2}
                borderRadius={Display.w1(14)}
                borderWidth={0}
                marginLeft={0}
                state={value}
                onCheckChangeListener={(isCheck) => onCheckChangeListener(isCheck)}
            />
        )
    }
    render() {
        return (
            <View style={[styles.middle, styles.line, curStyles.box]}>
                { this.titleView() }
                { this.switchView() }
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    box: {
        height: Display.w1(45),
        paddingHorizontal: Display.w1(15),
        justifyContent: 'space-between'
    },
    titleFont: {
        fontSize: 16, color: '#323232'
    }
})
