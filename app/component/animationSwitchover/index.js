/**
 * @activeName:
 * @description:
 * @Author: wuyucun
 * @Date: 1/16/21
 */
import React from 'react'
import { Animated, Text, View, Easing } from 'react-native'

export default class AnimationSwitchover extends React.Component {
    state = {
        fadeInOpacity: new Animated.Value(0),
        scaletion: new Animated.Value(0.8)
    }
    
    componentDidMount() {
        if (this.props.isStart) {
            this.startAnimation()
        } else {
            this.setState({
                fadeInOpacity: new Animated.Value(1),
                scaletion: new Animated.Value(1)
            })
        }
    }
    /**
     * 用于列表用，越是往下的数据展示的速度越慢，希望可以复用多个地方
     */
    startAnimation = () => {
        // const { index } = this.props
        // let duration = 500 + (index * 50)
        let spring = Animated.spring
        Animated.parallel(['scaletion', 'fadeInOpacity'].map(property => {
            return spring(this.state[property], {
                toValue: 1,
                duration: 500,
                easing: Easing.linear,
                useNativeDriver: true
            });
        })).start()
    }

    render() {
        return (
            <Animated.View style={[{
                ...this.props.style,
                opacity: this.state.fadeInOpacity,
                transform: [{
                    scale: this.state.scaletion
                }]
            }]}>
                {this.props.children}
            </Animated.View>
        )
    }
}
