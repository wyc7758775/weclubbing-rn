import React,{Component} from "react";
import {Easing,View} from "react-native";
import * as Animatable from 'react-native-animatable';

class AnimatedShake extends Component<{}> {
    constructor(props) {
        super(props);
        this.state = {
            startAction:false,
        }
    }
    componentDidMount(){
    }

    startAnimation =()=>{
        this.setState({startAction:true});
    }

    onAnimationEnd =()=>{
        this.setState({startAction:false});
    }

    makeZoomInTranslation = (translationType, pivotPoint) => {
        return {
            easing: Easing.bezier(0.42, 0, 0.58, 1),
            0: {
                [translationType]: 0,
            },
            0.2: {
                [translationType]: pivotPoint,
            },
            0.3: {
                [translationType]: 0,
            },
            0.5: {
                [translationType]: pivotPoint/2,
            },
            0.6: {
                [translationType]: 0,
            },
            1: {
                [translationType]: 0,
            },
        };
    }
    render() {
        if(!this.state.startAction){
            return(
                <View>
                    {this.props.children}
                </View>
            )
        }
        return(
            <Animatable.View useNativeDriver={true} onAnimationEnd={this.onAnimationEnd} animation={this.makeZoomInTranslation('translateX', -8)} style={[{alignSelf:'center'}]}>
                {this.props.children}
            </Animatable.View>
        );
    }
}

export default AnimatedShake;