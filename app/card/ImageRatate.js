import React, {Component} from 'react';
import { View,Animated,Easing} from 'react-native';
import PropTypes from "prop-types";
import Display from "../core/Display";

class ImageRatate extends Component {
    constructor(props) {
        super(props);
        this.spinValue = new Animated.Value(0);
    }

    static defaultProps = {
        source:null,
        width:Display.w1(50),
        height:Display.w1(50),
    };
    props : {
        source:PropTypes.string,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    componentDidMount(){
        this.spin();
    }
    componentWillUnmount() {
        if(this.timer){
            clearTimeout(this.timer)
        }
    }

    //旋转方法
    spin = () => {
        this.spinValue.setValue(0);
        Animated.timing(this.spinValue,{
            toValue: 1, // 最终值 为1，这里表示最大旋转 360度
            duration: 4000,
            easing: Easing.linear,
        }).start(() => {
            this.spin();
        })
    }
    render() {
        return(
            <View>
                <Animated.Image style={[{width:this.props.width,height:this.props.height,borderRadius:this.props.width/2,transform:[{rotate: this.spinValue.interpolate({
                            inputRange: [0, 1],//输入值
                            outputRange: ['0deg', '360deg'] //输出值
                        }) }]}]} source={this.props.source}/>
            </View>
        );
    }
}

export default ImageRatate
