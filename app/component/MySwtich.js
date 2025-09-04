/**
 * @author YASIN
 * @version [React Native PABank V01,17/2/23]
 * @date 17/2/23
 * @description MySwtich
 */
import React,{Component}from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Animated,
    TouchableWithoutFeedback,
    PanResponder,
    Image,
    ImageBackground,
}from 'react-native';
import press from '../core/press';
import Display from '../core/Display';
import TabRouter from 'react-navigation/src/routers/TabRouter';

class ThumbView extends Component {

    static defaultProps = {
        borderRadius:14,
        borderColor:'#cccccc',
        borderWidth:1,
    }

    props : {
        borderColor:PropTypes.string,
        borderRadius:PropTypes.number,
        borderWidth:PropTypes.number,
    }

    render() {
        return (
            <View
                style={this.props.style}
            >
                <View
                    style={[{
                        width:this.props.borderRadius*2,
                        height:this.props.borderRadius*2,
                        borderRadius:this.props.borderRadius,
                        borderColor: this.props.borderColor,
                        borderWidth:this.props.borderWidth,
                        backgroundColor:'#ffffff',
                    }]}
                />
            </View>
        );
    }
}

const Thumb = Animated.createAnimatedComponent(ThumbView);
export default class MySwtich extends Component {

    static defaultProps = {
        checkedColor: global_mainColor.mainColor,
        unCheckColor: '#c7c7c7',
        borderRadius:Display.w1(14),
        buttonWidth:Display.w1(48),
        buttonHeight:Display.w1(14)*2,
        state:1,
        marginLeft:0,
        ThumbBorderColor:'transparent',
        borderWidth: 0,
        borderColor: '#cccccc',
        left:0,
        lock:false,
        isCanTouch: true
    }

    props : {
        checkedColor:PropTypes.string,
        unCheckColor:PropTypes.string,
        ThumbBorderColor:PropTypes.string,
        borderRadius:PropTypes.number,
        buttonWidth:PropTypes.number,
        buttonHeight:PropTypes.number,
        state:PropTypes.number,
        left:PropTypes.number,
        marginLeft:PropTypes.number,
        borderWidth:PropTypes.number,
        borderColor:PropTypes.string,
        lock:PropTypes.bool,
        isCanTouch: PropTypes.bool
    }

    constructor(props) {
        super(props);
        let self=this;
        //按钮开关状态 初始状态
        this.check = (props.state == 1);
        this.state = {
            translateX:0
        };
        this._animatedThumbLeft = new Animated.Value(this.check ? props.buttonWidth - this.props.borderRadius*2 - this.props.borderWidth*2 : 0);

        this._animatedThumbLeft.addListener(()=>{
            self.container&&self.container.setNativeProps({
                style:[
                    self.props.style,
                    {
                        backgroundColor:self._getBgColor()
                    }
                ]
            });
        })

        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,

            onPanResponderGrant: (evt, gestureState) => {
                // 开始手势操作。给用户一些视觉反馈，让他们知道发生了什么事情！
                // let x=(gestureState.x0);
                // console.log('x-->'+x);
            },
            onPanResponderMove: (evt, gestureState) => {
                if (!this.props.isCanTouch) return
                // 最近一次的移动距离为gestureState.move{X,Y}
                if(!this.props.lock){
                    let x=(self._animatedThumbLeft._value + gestureState.dx - this.props.marginLeft);
                    // console.log('move x-->'+gestureState.dx);
                    if(x>self.props.buttonWidth - this.props.borderRadius*2 - this.props.borderWidth*2){
                        x=self.props.buttonWidth - this.props.borderRadius*2 - this.props.borderWidth*2
                    }
                    if(x<0){
                        x=0
                    }
                    self._animatedThumbLeft.setValue(x);
                }

                // 从成为响应者开始时的累计手势移动距离为gestureState.d{x,y}
            },
            onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: (evt, gestureState) => {
                if (!this.props.isCanTouch) return
                // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
                // 一般来说这意味着一个手势操作已经成功完成。
                // console.log('onPanResponderRelease');
                if(!this.props.lock){
                    //点击处理
                    if(Math.abs(gestureState.dx) <= 2){
                        Animated.timing(self._animatedThumbLeft, {
                            toValue: !this.check ? this.props.buttonWidth - this.props.borderRadius*2 - this.props.borderWidth*2 : 0,
                            duration: 200
                        }).start(()=> {
                            this.check=!this.check;
                            self._onPress(this.check);
                        });
                    }else{
                        let operation = this.check;
                        //拖拽处理
                        if(self._animatedThumbLeft._value - this.props.marginLeft < (self.props.buttonWidth - this.props.borderRadius*2) / 2){
                            //关
                            operation = false;
                        }else{
                            //开
                            operation = true;
                        }
                        if (operation != this.check) {
                            //状态改变
                            this.check = operation;
                            self._onPress(this.check);
                        }else {
                            //状态不变
                            Animated.timing(self._animatedThumbLeft, {
                                toValue: this.check ? this.props.buttonWidth - this.props.borderRadius*2 - this.props.borderWidth*2 : 0,
                                duration: 200
                            }).start();
                        }
                    }
                }

            },
            onPanResponderTerminate: (evt, gestureState) => {
                // 另一个组件已经成为了新的响应者，所以当前手势将被取消。
            },
            onShouldBlockNativeResponder: (evt, gestureState) => {
                // 返回一个布尔值，决定当前组件是否应该阻止原生组件成为JS响应者
                // 默认返回true。目前暂时只支持android。
                return true;
            },
        });
    }
    render() {
        if (this.check != (this.props.state == 1)){
            this.check = (this.props.state == 1);
            this._transplateX()
        }
        return (
            <View style={[{marginLeft:this.props.marginLeft}]}{...this._panResponder.panHandlers}>
                <TouchableWithoutFeedback onPress={press.onPress(this._onPress)}
                >
                    <View
                        ref={(ref)=>{
                            this.container=ref;
                        }}
                        onCheckChangeListener
                        style={{width: this.props.buttonWidth,
                            height:this.props.buttonHeight,
                            borderRadius:this.props.borderRadius,
                            borderWidth: this.props.borderWidth,
                            borderColor: this.props.borderColor,
                            justifyContent: 'center',
                            left:this.props.left,
                            padding:1,
                            backgroundColor:this._getBgColor()}}
                    >
                        <Thumb
                            borderColor={this.props.ThumbBorderColor}
                            borderRadius={this.props.borderRadius}
                            style={[{
                                width:this.props.borderRadius*2,
                                height:this.props.borderRadius*2,
                                left:this._animatedThumbLeft,
                                top:0,
                                alignItems:'center'
                            }]}
                        />
                    </View>
                </TouchableWithoutFeedback>
            </View>
        );
    }

    _onPress = (check) => {
        this.props.onCheckChangeListener&&this.props.onCheckChangeListener(check);
        // this._transplateX()
    }

    _getBgColor = () => {
        if (this.check) {
            return this.props.checkedColor;
        } else {
            return this.props.unCheckColor;
        }
    }

    _transplateX= () => {
        let self=this;
        Animated.timing(this._animatedThumbLeft, {
            toValue: this.check ? this.props.buttonWidth - this.props.borderRadius*2 - this.props.borderWidth*2 : 0,
            duration: 200
        }).start(()=> {

        });
    }
}
