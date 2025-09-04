import React, {Component} from 'react';
import { View,Animated,Easing,Dimensions,TouchableOpacity} from 'react-native';
import press from "../core/press";
import PropTypes from "prop-types";

/**
 * 贺卡名片详情 音乐转动控件
 * author lhf
 * date 2019-12-18 11:23:50
 */
class MusicRotate extends Component<{}> {
    constructor(props) {
        super(props);
        this.state = {
            rotateValue: new Animated.Value(0),  //旋转

        };
        this.isPause=false,
        this.mAnimate = Animated.timing(this.state.rotateValue, {
            toValue: 1,
            duration: 3000,
            easing: Easing.inOut(Easing.linear),
            isInteraction: false,
        });
    }
    componentDidMount() {
        this.startAnim()
    }
    static defaultProps = {
        isP:null,
        onPress:null,
    };
    props : {
        onPress:PropTypes.func,
        isP:any,
    };

    press = ()=>{
        if(this.props.onPress){
            this.props.onPress();
        }
        this.props.isP?this.pauseAnim() : this.startAnim();
    }

    stop = ()=>{
        this.pauseAnim();
    }

    play = ()=>{
        this.startAnim();

    }
    render() {
        return (
            <TouchableOpacity onPress={press.onPress(() =>{this.press()})}>
                <View style={{justifyContent: 'center',alignItems: 'center'}}>
                    <Animated.Image ref='mAnimate'  source={require("../img/card/music.png")} style={
                        {
                            width: 41,
                            height: 41,
                            borderRadius: 41/4,
                            transform: [{
                                rotate: this.state.rotateValue.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: ['0deg', '360deg'],
                                })
                            }],
                        }
                    }/>
                </View>
            </TouchableOpacity>


        );
    }



    //重复动画
    _imgStarting = () => {
        if (this.isPause) {
            this.state.rotateValue.setValue(0);
            this.mAnimate.start(() => {
                this._imgStarting()
            })
        }
    };

    startAnim(){
        if (this.isPause){ //避免多次点击启动多次动画出现异常.
            return
        }
        this.isPause=true;
        this.mAnimate.start(() => {
            this.mAnimate = Animated.timing(this.state.rotateValue, {
                toValue: 1,
                duration: 3000,
                easing: Easing.inOut(Easing.linear),
                isInteraction: false,
            });
            this._imgStarting()
        })
    }

    pauseAnim(){
        if (!this.isPause){   //避免多次点击启动多次动画出现异常.
            return
        }
        this.isPause=false;

        this.state.rotateValue.stopAnimation((oneTimeRotate) => {
            //计算角度比例
            this.mAnimate = Animated.timing(this.state.rotateValue, {
                toValue: 1,
                duration: (1 - oneTimeRotate) * 3000,
                easing: Easing.inOut(Easing.linear),
                isInteraction: false,
            });
        });
    }

}
export default MusicRotate;
