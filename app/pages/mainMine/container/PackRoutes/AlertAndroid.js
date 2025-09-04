import React from 'react'
import {
  View, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types'

import TextView from '../../../../component/TextView'
import TextInput from '../../../../component/textinput'
import press from '../../../../core/press'
import NavView from '../../../../core/NavView'
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'

export default class AlertAndroid extends NavView {

  static props = {
    isShow: PropTypes.bool,
    AlertDetermine: PropTypes.func
  }

  constructor(props) {
    super(props)
    this.state = {
      verificationCode: ''
    }
  }

  render() {
    if (!this.props.isShow) return null

    return (
      <View style={[styles.centerView, {
        position: 'absolute',
        backgroundColor: '#2f2f2faa',
        width: '100%',
        height: '100%'
      }]}>
        <View style={[styles.middle, {
          backgroundColor: '#fff',
          borderRadius: 6,
          width: Display.w1(320)
        }]}>
          <TextView style={{
            fontSize: 14,
            color: '#323232',
            marginTop: Display.w1(10),
            fontWeight: '400'
          }}>请输入验证码</TextView>
          <TextView style={{
            fontSize: 12,
            color: '#323232',
            marginTop: Display.w1(10)
          }}>验证码已通过短信形式发送至您的手机，请耐心等待</TextView>
          <View style={[styles.centerView, { borderWidth: 1, marginTop: Display.w1(10) }]}>
            <TextInput onChangeText={(content) => {
              this.setState({ verificationCode: content })
            }}
              placeholder="请填写验证码" underlineColor='#32323200'
              keyboardType="numeric"
              placeholderTextColor={"#a0a0a0"}
              textAlignVertical='top'
              autoFocus={false}
              multiline={true}
              style={[{
                width: Display.w1(250),
                height: Display.w1(40),
                fontSize: 14,
                color: '#323232'
              }]}
              value={this.state.verificationCode} />
          </View>
          <View style={[styles.line, {
            height: Display.w1(40),
            marginTop: Display.w1(15),
            marginBottom: Display.w1(10),
            width: '100%'
          }]}>
            <View style={[styles.flex, styles.centerView]}>
              <TouchableOpacity style={[styles.centerView, {
                backgroundColor: '#a0a0a0',
                width: Display.w(350),
                height: 30,
                borderRadius: 3
              }]} onPress={press.onPress(this.props.AlertDetermine, this.state.verificationCode)}>
                <TextView style={{ color: '#ffffff' }}>确定</TextView>
              </TouchableOpacity>
            </View>
            <View style={[styles.flex, styles.centerView]}>
              <TouchableOpacity style={[styles.centerView, {
                backgroundColor: '#a0a0a0',
                width: Display.w(350),
                height: 30,
                borderRadius: 3
              }]} onPress={press.onPress(() => {
                this.props.close()
              })}>
                <TextView style={{ color: '#ffffff' }}>取消</TextView>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    )
  }
}