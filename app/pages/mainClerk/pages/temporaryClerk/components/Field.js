import React, { PureComponent } from 'react'
import {
  View, StyleSheet, Image
} from 'react-native'
import PropTypes from 'prop-types'
import TextInput from "../../../../../component/textinput"
import styles from '../../../../../core/styles'
import TextView from '../../../../../component/TextView'
import util from '../../../../../core/util'
import Display from '../../../../../core/Display'


export default class Field extends PureComponent {
  constructor(props) {
    super(props)
  }

  static defaultProps = {
    placeholder: '请输入',
    maxLength: 50,
    value: '',
    title: '名称',
    isShowRight: true,
    icon: null,
    isRequest: true,
    keyboardType: 'default'
  }

  static props = {
    onChangeText: PropTypes.func,
    maxLength: PropTypes.number,
    value: PropTypes.string,
    placeholder: PropTypes.string,
    rightView: PropTypes.any,
    isShowRight: PropTypes.bool,
    icon: PropTypes.any,
    isRequest: PropTypes.bool,
    keyboardType: PropTypes.string
  }

  renderInputView = () => {
    const { rightView, placeholder, maxLength, onChangeText, value, isShowRight } = this.props
    if (!isShowRight) return <View />
    if (rightView) {
      return <View style={[styles.flex, styles.center, styles.bottom]}>
        {rightView()}
      </View>
    }
    return (
      <TextInput
        keyboardType={this.props.keyboardType}
        placeholder={placeholder} placeholderTextColor={"#a0a0a0"} maxLength={maxLength}
        onChangeText={(text) => onChangeText(text)}
        value={value}
        style={curStyles.inputNameFont}
      />
    )
  }

  leftView = () => {
    const { title, icon } = this.props
    return <View style={[styles.line, styles.middle, curStyles.leftCard]}>
      <View style={[curStyles.imgBox]}>
        {icon ? <Image resizeMode={'stretch'} style={[curStyles.imgBox, { tintColor: '#A0A0A0'}]} source={icon} /> : null}
      </View>
      <View style={{width: Display.w1(12)}}></View>
      <TextView style={[curStyles.titleFont]}>
        {title}
      </TextView>
      {
        this.props.isRequest? <TextView style={{color: 'red', marginLeft: Display.w1(2)}}>*

        </TextView>: null
      }
      
    </View>
  }

  render() {
    return <View style={[styles.line, styles.between, styles.middle, curStyles.box]}>
      {this.leftView()}
      {this.renderInputView()}
    </View>
  }
}

const curStyles = StyleSheet.create({
  box: {
    height: Display.w1(48),
    paddingHorizontal: Display.w1(16),
  },
  nameFont: {
    fontSize: 16, color: '#323232'
  },
  inputBox: {
    height: Display.w1(45),
    paddingLeft: Display.w1(15),
    paddingRight: Display.w1(15)
  },
  inputNameFont: { flex: 1, fontSize: 14, color: '#323232', textAlign: 'right' },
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
  },
  titleFont: {
    fontSize: util.displayFontSizeLock(16)
  },
  imgBox: {
    width: Display.w1(18),
    height: Display.w1(18),
   
  },
  leftCard: {
    minWidth: Display.w1(63)
  }
})
