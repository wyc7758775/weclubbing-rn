import React, {Component} from 'react'
import {
    View, StyleSheet
} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../../core/Display"
import styles from "../../../core/styles"
import TextView from "../../../component/TextView"
import TextInput from "../../../component/textinput"
import AutoExpandingInput from "../../../component/AutoExpandingInput";


export default class CInput extends Component {
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        name: '名称',
        value: '',
        placeholder: '请输入',
        isAuto: false,
        maxLength: 40
    }

    props: {
        name: PropTypes.string,
        value: PropTypes.string,
        placeholder: PropTypes.string,
        isAuto: PropTypes.bool,
        maxLength: PropTypes.num
    }
    autoInputExpandingView = () => {
        const { value, placeholder, onChangeText } = this.props
        return (
            <View style={curStyles.autoInputBox}>
                <AutoExpandingInput
                    onChangeText={(text) => onChangeText(text)}
                    fontSize={14}
                    height={Display.w1(80)}
                    maxLength={200}
                    placeholder={placeholder}
                    multiline={true}
                    value={value}/>
                <TextView style={curStyles.enterNumberFont}>{value.length + '/200'}</TextView>
            </View>
        )
    }
    inputView = () => {
        const { value, placeholder, maxLength, onChangeText } = this.props
        return (
            <View style={[styles.middle, styles.line, curStyles.inputBox]}>
                <TextInput
                    placeholder={placeholder} placeholderTextColor={"#a0a0a0"} maxLength={maxLength}
                    onChangeText={(text) => onChangeText(text)}
                    value={value}
                    style={curStyles.inputNameFont}
                />
                <TextView style={curStyles.inputValueFont}>{value.length + '/40'}</TextView>
            </View>
        )
    }

    render() {
        const {isAuto, name} = this.props
        return (
            <View>
                <View style={[styles.middle, styles.line, curStyles.box]}>
                    <TextView style={curStyles.nameFont}>{ name }</TextView>
                </View>
                {isAuto ? this.autoInputExpandingView() : this.inputView()}
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    box: {
        height: Display.w1(45), paddingLeft: Display.w1(15)
    },
    nameFont: {
        fontSize: 16, color: '#323232'
    },
    inputBox: {
        height: Display.w1(45),
        paddingLeft: Display.w1(15),
        paddingRight: Display.w1(15)
    },
    inputNameFont: {flex: 1, fontSize: 14, color: '#323232'},
    inputValueFont: {
        fontSize: 12,
        color: '#a0a0a0',
        marginLeft: Display.w1(15)
    },
    autoInputBox: {
        paddingLeft: Display.w1(15),
        paddingRight: Display.w1(15),
        paddingTop: Display.w1(10),
        paddingBottom: Display.w1(10)
    },
    enterNumberFont: {
        fontSize: 12, color: '#a0a0a0',
        textAlign: 'right'
    }
})
