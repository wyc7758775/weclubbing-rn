import React from 'react'
import {
  Animated,
  Easing,
  Platform,
  Text
} from 'react-native'
import PropTypes from 'prop-types'

import util from '../../../../../core/util'

export default class AnimatedNumber extends React.PureComponent {
  static propTypes = {
    textStyle: Text.propTypes.style,
    duration: PropTypes.number,
    animateType: PropTypes.oneOf(['timing', 'spring']),
    animateConfig: PropTypes.object,
    textConfig: PropTypes.object,
    text: PropTypes.number,
    initialValue: PropTypes.number,
    isStartAnimation: PropTypes.bool,
    fontSize: PropTypes.number
  }

  static defaultProps = {
    textStyle: {},
    duration: 3000,
    animateType: 'timing',
    animateConfig: {},
    textConfig: {},
    text: 0,
    initialValue: 0,
    isStartAnimation: true,
    fontSize: 18
  }
  _isMounted = false;

  constructor(props) {
    super(props)
    this.magicValue  = new Animated.Value(props.initialValue)
    this.state = {
      displayValue: props.text,
      isStartAnimation: true,
      isUnit: false // 是否切换成万
    }

  }

  componentDidMount() {
    this._isMounted = true;

    this.listTest = this.magicValue.addListener(({ value }) => {
      let currentValue = ~~value // ~~省略掉小数点
      if (value > 10000000000) {
        currentValue = ~~parseInt(value / 100000000) + '亿'
      } else if (value > 1000000000) {
        currentValue = ~~parseInt(value / 10000000) + '千万'
      } else if (value > 100000000) {
        currentValue = ~~parseInt(value / 1000000) + '百万'
      } else if (value > 1000000) {
        currentValue = ~~parseInt(value / 10000) + '万'
      }
      this.setState({ displayValue: currentValue })
    })
    if (this.state.isStartAnimation) {
      requestAnimationFrame(() => {
        this.animateStart()
      })
    }
  }

  componentWillUnmount() {
    this.listTest = null
    this._isMounted = false;
    this.magicValue.removeListener()
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.text !== nextProps.text) {
      this.animateStart(nextProps)
    }
  }

  animateStart = props => {
    const { text, animateType = 'timing', animateConfig, duration } = props || this.props
    Animated[animateType](this.magicValue, {
      toValue: text,
      easing: Easing.ease,
      duration: duration,
      useNativeDriver: true,
      ...animateConfig,
    }).start()
  }

  render() {
    if (!this._isMounted) return null
    const { textConfig, textStyle, fontSize } = this.props
    const { displayValue, isUnit } = this.state
    const unit = isUnit ? '万' : ''
    const size = util.displayFontSize(fontSize)
    const fontStyle = Platform.OS === 'android' ? { fontFamily: '' } : {}
    return (
      <Animated.Text style={[textStyle, { fontSize: size, }, fontStyle]} {...textConfig}>
        {displayValue} {unit}
      </Animated.Text>
    )
  }
}
