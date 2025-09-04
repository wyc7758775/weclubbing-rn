import React from 'react'
import { Animated, Text, View, Easing } from 'react-native'
import PropTypes from 'prop-types'

export default class AnimationCollapse extends React.Component {
  state = {
    opacity: new Animated.Value(0),
    offset: new Animated.Value(0),
    scaleY: new Animated.Value(0),
    height: new Animated.Value(0),
  }

  static defaultProps = {
    duration: 180,
    wrapHeight: 200
  }

  static props = {
    children: PropTypes.any,
    duration: PropTypes.number,
    wrapHeight: PropTypes.number
  }

  componentDidMount() {
    if (this.props.isStart) {
      this.startAnimation()
    }
    if (!this.props.isStart) {
      this.recoverAnimation()
    }
  }
  componentWillReceiveProps(nextProps) {
    if (nextProps.isStart !== this.props.isStart) {
      if (nextProps.isStart) {
        this.startAnimation()
      } else {
        this.recoverAnimation()
      }
    }
  }
  startAnimation = () => {
    let spring = Animated.spring

    Animated.sequence(
      Animated.parallel(['opacity', 'height'].map(property => {
        return spring(this.state[property], {
          toValue: 1,
          duration: this.props.duration,
          // useNativeDriver: true
        })
      })
      ).start()
    )
  }

  recoverAnimation = () => {
    this.setState({
      opacity: new Animated.Value(0),
    })
  }

  render() {
    const { children } = this.props
    return (
      <Animated.View style={[{
        ...this.props.style,
        opacity: this.state.opacity,
        maxHeight: this.state.height.interpolate({
          inputRange: [0, 1],
          outputRange: [0, this.props.wrapHeight]
        }),
        // transform: [{
        //   scaleY: this.state.scaleY.interpolate({
        //     inputRange: [0, 1],
        //     outputRange: [0, 1]
        //   })
        // }, {
        //   translateY: this.state.offset.interpolate({
        //     inputRange: [0, 1],
        //     outputRange: [-100, 0]
        //   })
        // }]
      }]}
      >
        {children}
      </Animated.View>
    )
  }
}
