
import React from 'react'
import { PanResponder, Platform, Dimensions, View } from 'react-native'
import PropTypes from 'prop-types'
import util from '../../../core/util'
import api from '../../../core/api'
import styles from '../../../core/styles'
import Display from '../../../core/Display'
import StatusBarTextColor from "../../../StatusBarTextColor"
export default class PanResponderButton extends React.PureComponent {
  constructor(props) {
    super(props)
    this.screenH = Dimensions.get('window').height
    this.bottom = Display.w1(Platform.OS === 'ios' && this.screenH > 700 ? 160 : 130)
    if (api.d.MerchantClertInvateBtnY != null && api.d.MerchantClertInvateBtnY != undefined) {
      this.bottom = api.d.MerchantClertInvateBtnY
    }
  }
  static defaultProps = {
    styles: {}
  }

  static props = {
    styles: PropTypes.any,
    onPress: PropTypes.func
  }

  componentWillMount() {
    this._panResponder = PanResponder.create({
      onStartShouldSetPanResponder: (evt, gestureState) => true,
      onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => true,
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
      onPanResponderTerminate: (evt, gestureState) => {
        api.save('MerchantClertInvateBtnY', this.bottom);
      },
      onShouldBlockNativeResponder: (evt, gestureState) => {
        return true;
      },
      onPanResponderGrant: (evt, gestureState) => {
        this.lastDy = 0;
        this.touchState = false;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (this.refInvateBtn) {
          let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w(StatusBarTextColor.BAR_HEIGHT);
          let newBottom = this.bottom - (gestureState.dy - this.lastDy)
          // 不超出顶部
          if (this.screenH - newBottom - Display.w1(70) - titleHeight < 0) {
            return;
          }
          // 不超出底部
          if (newBottom < 0) {
            return;
          }
          this.bottom = newBottom;

          this.refInvateBtn.setNativeProps({
            style: { bottom: this.bottom }
          }
          );
          this.lastDy = gestureState.dy;
        }
        // 如果累计的移动距离小于5 则表示没移动
        if (gestureState.dy < 5 && gestureState.dy > -5) {
          this.touchState = false;
        } else {
          this.touchState = true;
        }
      },
      onPanResponderTerminationRequest: (evt, gestureState) => true,
      onPanResponderRelease: (evt, gestureState) => {
        if (!this.touchState) {
          this.props.onPress && this.props.onPress()
        }
        api.save('MerchantClertInvateBtnY', this.bottom)
      }
    })
  }

  render() {
    return (
      <View style={[styles.absolute, styles.centerView, {
        bottom: this.bottom,
        right: Display.w1(15),
        width: Display.w1(54),
        height: Display.w1(54),
        zIndex: 999999
      }, this.props.styles]}
        {...this._panResponder.panHandlers} ref={ref => this.refInvateBtn = ref}>
        {this.props.children}
      </View>
    )
  }
}