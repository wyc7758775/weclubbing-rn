/**
 * @activeName: 修改版本
 * @description:
 * @Author: wuyucun
 * @Date: 1/17/21
 */
import React from 'react'
import { Animated, Text, View, Easing } from 'react-native'

import Display from "../../../core/Display"


export default class AnimationByExtra extends React.PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            countOpacity: new Animated.Value(1),
            countRight: new Animated.Value(0),
            countTop: new Animated.Value(0),

            salesOpacity: new Animated.Value(0),
            salesRight: new Animated.Value(0),
            salesTop: new Animated.Value(0),
        }
    }

    /**
     * count animation
     */
    countFade = () => {
        let timing = Animated.timing
     
        Animated.parallel([
            timing(
                this.state.countOpacity, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
            timing(
                this.state.countRight, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
            timing(
                this.state.countTop, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
        ]).start()
    }
    countAppear = () => {
        let timing = Animated.timing
        Animated.parallel([
            timing(
                this.state.countOpacity, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),            
            timing(
                this.state.countRight, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
            timing(
                this.state.countTop, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
        ]).start()
    }
    /**
     * sales animation
     */
    salesFade = () => {
        let timing = Animated.timing
        Animated.parallel([
            timing(
                this.state.salesOpacity, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
            timing(
                this.state.salesRight, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
            timing(
                this.state.salesTop, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
        ]).start()
    }
    salesAppear = () => {
        let timing = Animated.timing
        Animated.parallel([
            timing(
                this.state.salesOpacity, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
            timing(
                this.state.salesRight, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.linear,
                }
            ),
            timing(
                this.state.salesTop, {
                    toValue: 0,
                    duration: 100,
                    easing: Easing.linear,
                }
            ),
        ]).start()
    }

    /**
     * current animation
     */
    getCurrentAnimationType = () => {
        const { type } = this.props
        if (type === 'count') {
            this.props.fade && this.countFade()
            this.props.appear && this.countAppear()
        } else {
            this.props.fade && this.salesFade()
            this.props.appear && this.salesAppear()
        }
    }
    /**
     * current animation styles 
     */
    getCurrentAnimationStyles = () => {
        const { type } = this.props

        if (type === 'count') {
            return this.countCurrentAnimation()
        } else {
            return this.salesCurrentAnimation()
        }
    }
    countCurrentAnimation = () => {
        let currentAnimation = {}
        if (this.props.fade) {
            currentAnimation = {
                opacity: this.state.countOpacity,
                right: this.state.countRight.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -Display.w1(4)]
                }),
                top: this.state.countTop.interpolate({
                    inputRange: [0,  1],
                    outputRange: [0, Display.w1(15)]
                }),
            }
        } else {
            currentAnimation = {
                opacity: this.state.countOpacity.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 0, 1]
                }),
                right: this.state.countRight.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, -Display.w1(5), 0]
                }),
                top: this.state.countTop.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, Display.w1(5) , 0]
                })
            }
        }
        return currentAnimation
    }
    salesCurrentAnimation = () => {
        let currentAnimation = {}
        if (this.props.fade) {
            currentAnimation = {
                opacity: this.state.salesOpacity,
                right: this.state.salesRight.interpolate({
                    inputRange: [0, 0, 1],
                    outputRange: [0, 0, -Display.w1(4)]
                }),
                top: this.state.salesTop.interpolate({
                    inputRange: [0, 0, 1],
                    outputRange: [0,  Display.w1(0), Display.w1(15)]
                }),
            }
        } else {
            currentAnimation = {
                opacity: this.state.salesOpacity.interpolate({
                    inputRange: [0, 0, 1],
                    outputRange: [0, 0, 1]
                }),
                right: this.state.salesRight.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0]
                }),
                top: this.state.salesTop.interpolate({
                    inputRange: [0, 0, 1],
                    outputRange: [0, Display.w1(8), 0]
                })
            }
        }
        return currentAnimation
    }

    render() {
        if (this.props.isStart) {
            this.getCurrentAnimationType()
        }
        let currentAnimation = this.getCurrentAnimationStyles()

        return (
            <Animated.View style={[currentAnimation]}>
                {this.props.children}
            </Animated.View>

        );
    }
}
