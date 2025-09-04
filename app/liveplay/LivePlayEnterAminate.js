import React, {PureComponent} from 'react';
import {View, Animated, Easing, Image, TouchableOpacity} from 'react-native';
import PropTypes from "prop-types";
import Display from "../core/Display";
import styles from "../core/styles";

class LivePlayEnterAminate extends PureComponent {
    constructor(props) {
        super(props);
        this.spinValue = new Animated.Value(0);
    }

    static defaultProps = {
        source:null,
    };
    props : {
        source:PropTypes.string,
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
            duration: 1400,
            easing: Easing.linear
        }).start(() => {
            this.spin();
        })
    }
    render() {
        //映射 0-1的值 映射 成 0 - 360 度
        return(
            <View>
                <Image source={require("../img/huanxinIM/cardlift_live_2.png")} style={{width:Display.w1(14),height:Display.w1(14)}}></Image>
                <Animated.Image style={[styles.absolute,{top:Display.w1(5),left:Display.w1(3),width:this.spinValue.interpolate({
                        inputRange: [0, 1],//输入值
                        outputRange: [Display.w1(4) ,Display.w1(6)] //输出值
                    }),height:this.spinValue.interpolate({
                        inputRange: [0, 1],//输入值
                        outputRange: [Display.w1(4) ,Display.w1(6)] //输出值
                    })}]} source={require("../img/huanxinIM/cardlift_live_poit.png")}/>
            </View>
        );
    }
}

export default LivePlayEnterAminate
