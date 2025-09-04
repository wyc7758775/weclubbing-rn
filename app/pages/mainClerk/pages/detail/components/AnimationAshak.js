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
        this.setState({
            top: new Animated.Value(0),
        })
        Animated.sequence(         
            Animated.timing(this.state.top, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true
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
                transform: [{
                    translateY: this.state.top.interpolate({
                        inputRange: [0, 0.25 , 0.5, 0.75 ,1],
                        outputRange: [0, -6 , 0, 6, 0]
                    })
                }],
                // top: this.state.top.interpolate({
                //     inputRange: [0, 0.25 , 0.5, 0.75 ,1],
                //     outputRange: [0, -6 , 0, 6, 0]
                // })
            }]}>
                {this.props.children}
      
            </Animated.View>
   
        )
    }
}
