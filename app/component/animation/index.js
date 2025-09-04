import React from 'react'
import { Animated, Text, View, Easing } from 'react-native'

export default class AnimationAshak extends React.Component {
    state = {
        top: new Animated.Value(0),
    }

    componentDidMount() {
        if (this.props.isStart) {
            this.startAnimation()
        }
    }
    startAnimation = () => {
        let timing = Animated.timing
        this.setState({
            top: new Animated.Value(0),
        })
        
        Animated.sequence(
            // Animated.parallel(['right', 'left'].map(property => {
            //     return timing(this.state[property], {
            //         toValue: 1,
            //         duration: 100,
            //     })
            // })
            // )
            Animated.timing(this.state.top, {
                toValue: 1,
                duration: 1000,
            })
            .start(() => {
                    let that = this
                    setTimeout(() => this.startAnimation(), 5000)
                }
            )
        )
        
    }

    render() {

        return (
            <Animated.View style={[{
                ...this.props.style,
                opacity: this.state.fadeInOpacity,
                // transform: [{
                //     rotateZ: this.state.rotation.interpolate({
                //         inputRange: [0, 1],
                //         outputRange: ['0deg', '360deg']
                //     })
                // }],
                top: this.state.top.interpolate({
                    inputRange: [0, 0.25 , 0.5, 0.75 ,1],
                    outputRange: [0, -12 , 0,12, 0]
                })
            }]}>
                {this.props.children}
                {/* <Animated.Text style={{
                    fontSize: this.state.fontSize.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12, 26]
                    })
                }}>我骑着七彩祥云出现了😈💨</Animated.Text> */}
            </Animated.View>
            // <Animated.View // 使用专门的可动画化的View组件
            //     style={[styles['demo' + i], {
            //         left: value.interpolate({
            //             inputRange: [0, 1],
            //             outputRange: [0, 200]
            //         })
            //     }]}>
            //     {/* style={{
            //         ...this.props.style,
            //         opacity: fadeAnim, // 将透明度指定为动画变量值
            //     }} */}
            // >
            //     {this.props.children}
            // </Animated.View>
        );
    }
}
