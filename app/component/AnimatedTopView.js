import React,{Component} from "react";
import {Animated} from "react-native";
class AnimatedTopView extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            top:new Animated.Value(0),
            opacity:new Animated.Value(0),
        }
    }
    static defaultProps = {
        callback:null,
        topHeight:100,
        timeCount:200,

    };
    props : {
        callback:PropTypes.func,
        topHeight:PropTypes.number,
        timeCount:PropTypes.number,

    };
    componentDidMount(){
        Animated.parallel([
            Animated.timing(this.state.top, {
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
            Animated.timing(this.state.top, {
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
            <Animated.View style={[{alignSelf:'center',top:this.state.top.interpolate({
                inputRange:[0,1],
                outputRange:[-this.props.topHeight,0]
            }),opacity:this.state.opacity}]}>
                {this.props.children}
            </Animated.View>
        );
    }
}

export default AnimatedTopView;