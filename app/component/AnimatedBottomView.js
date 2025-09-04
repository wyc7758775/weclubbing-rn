import React,{Component} from "react";
import {Animated} from "react-native";
class AnimatedBottomView extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            bottom:new Animated.Value(0),
            opacity:new Animated.Value(0),
        }
    }
    static defaultProps = {
        callback:null,
        bottomHeight:200,
        timeCount:300,

    };
    props : {
        callback:PropTypes.func,
        bottomHeight:PropTypes.number,
        timeCount:PropTypes.number,

    };
    componentDidMount(){
        Animated.parallel([
            Animated.timing(this.state.bottom, {
                toValue: 1,
                duration: this.props.timeCount,
            }),
            Animated.timing(this.state.opacity, {
                toValue: 1,
                duration: this.props.timeCount,
            })
        ]).start();
    }
    componentWillUnmount(){
        if(this.timer){
            clearTimeout(this.timer);
        }
    }
    destory = () =>{
        Animated.parallel([
            Animated.timing(this.state.bottom, {
                toValue: 0,
                duration: this.props.timeCount,
            }),
            Animated.timing(this.state.opacity, {
                toValue: 0,
                duration: this.props.timeCount,
            })
        ]).start();
        if(this.props.callback){
            this.timer = setTimeout(this.props.callback,this.props.timeCount+5);
        }

    }

    render() {
        return(
            <Animated.View style={[{alignSelf:'center',bottom:this.state.bottom.interpolate({
                inputRange:[0,1],
                outputRange:[-this.props.bottomHeight,0]
            }),opacity:this.state.opacity}]}>
                {this.props.children}
            </Animated.View>
        );
    }
}

export default AnimatedBottomView;