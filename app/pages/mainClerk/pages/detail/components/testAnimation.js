import React from 'react'
import {
  StyleSheet,
  View,
  Easing,
  Animated
} from 'react-native'
import constant from '../../../../../core/constant'
import Display from "../../../../../core/Display"
import * as Animatable from 'react-native-animatable'
import WrapComponent from "../../../../../component/wrap-component/WrapComponent";



class TestAnimation extends React.PureComponent {
  constructor(props) {
    super(props)
    this.state = {
      animatedValue: new Animated.Value(0),
      zIndexValue: new Animated.Value(0),

      pan: new Animated.ValueXY(0, 0),
      fadeInOpacity: new Animated.Value(1),
      currentIndex: 0,
    }

  }

  componentDidMount() {
    this.timerOut = setTimeout(() => {
      this.timer = setInterval(this._startAnimation, 8000)
    }, 4000)
  }

  componentWillUnmount() {
    if (this.timerOut) {
      clearTimeout(this.timerOut)
    }
    this.timer && clearInterval(this.timer)
  }

  fadeAnimate = (translationType, pivotPoint) => {
    return {
      easing: Easing.bezier(0.175, 0.885, 0.32, 1),
      useNativeDriver: true,
      0: {
        opacity: 1,
        [translationType]: 0,
      },
      0.6: {
        opacity: 0.4,
        [translationType]: pivotPoint / 4,
      },
      1: {
        opacity: 0,
        [translationType]: pivotPoint / 2,
      },
    };
  }

  appearAnimate = (translationType, pivotPoint) => {
    return {
      easing: Easing.bezier(0.175, 0.885, 0.32, 1),
      useNativeDriver: true,
      0: {
        opacity: 0.6,
        scale: 0.83,
        [translationType]: pivotPoint,
      },
      0.6: {
        opacity: 0.7,
        scale: 0.9,
        [translationType]: pivotPoint / 2,
      },
      1: {
        opacity: 1,
        scale: 1,
        [translationType]: 0,
      },
    };
  }

  _startAnimation = () => {
    let index = this.state.currentIndex%2
    if (this.countRef) {
      if (index == 0) {
        this.countRef.animate(this.fadeAnimate("translateY", -Display.w1(35)))
        this.props.changeTiming && this.props.changeTiming(1)
      } else if (index == 1) {
        this.countRef.animate(this.appearAnimate("translateY", Display.w1(40)))
        this.props.changeTiming && this.props.changeTiming(2)
      } 
    }

    if (this.salesRef) {
      if (index == 0) {
        this.salesRef.animate(this.appearAnimate("translateY", Display.w1(40)))
        this.props.changeTiming && this.props.changeTiming(3)
      } else if (index == 1) {
        this.salesRef.animate(this.fadeAnimate("translateY", -Display.w1(35)))
        this.props.changeTiming && this.props.changeTiming(4)
      } 
    }
    var index1 = (this.state.currentIndex+2)%2
    var index2 = (this.state.currentIndex+1)%2
    this.countRef && this.countRef.setNativeProps({zIndex: index1+200})
    this.salesRef && this.salesRef.setNativeProps({zIndex: index2+200})

    this.setState({ currentIndex: this.state.currentIndex + 1 })
  }

  render() {
    return (
      <React.Fragment>
        <Animatable.View
          ref={(ref) => { this.salesRef = ref }}
          style={[curStyles.card, {
            opacity: 0,
            transform: [
              { scale: 0.83 },
              { translateY: 25 },
            ]
          }]}>
          {this.props.children[1]}
        </Animatable.View>

        <Animatable.View
          ref={(ref) => { this.countRef = ref }}
          style={[curStyles.card, {
            opacity: 1,
            transform: [
              { scale: 1 }
            ]
          }]}>
          {this.props.children[0]}
        </Animatable.View>
      </React.Fragment>
    )
  }
}
export default WrapComponent(TestAnimation);


const curStyles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: constant.WINDOW.width,
    height: Display.w1(80),
  }
})