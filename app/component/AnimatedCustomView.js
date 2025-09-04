import React,{Component} from "react";
import {View, Animated, Easing} from "react-native";
import PropTypes from 'prop-types';

class AnimatedCustomView extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            bShow:false,
        }
    }

    static defaultProps = {
        callback:null,
        children:null,
        animation:null,
    };

    props : {
        callback:PropTypes.func,
        children:any,
        animation:PropTypes.func,
    };

    componentDidMount(){
    }
    componentWillUnmount(){
    }

    makeZoomInTranslation = ()=> {
        if (this.props.animation) {
            return this.props.animation();
        }
        let translationType = 'translateY';
        let pivotPoint = -60;
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }


    render() {
        if (!this.state.bShow) {
            return null;
        }

        return(
            <Animated.View animation={this.makeZoomInTranslation}>
                {this.props.children}
            </Animated.View>
        );
    }
}
export default AnimatedCustomView;