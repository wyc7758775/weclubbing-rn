/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import {
    StyleSheet,
    Text,
    View,
    Image,
    Animated, Easing, Dimensions,
} from 'react-native';
import PropTypes from 'prop-types';
import UI from './BarrageUI';
import api from "../../core/api";
import TextView from "../../component/TextView";
const imageWidth = 20;

export default class BarrageItem extends Component {
    constructor(props) {
        super(props);
        this.state ={
            positionValue: new Animated.Value(0),
        }
        this.position = UI.size.screenWidth;
        this.isFreeState = false; // 是否空闲
        this.width = 0; // 弹幕本身的宽度
    }

    static propTypes = {
        data: PropTypes.object, // 数据
        line: PropTypes.number, // 弹道位置
        heightOfLine: PropTypes.number, // 弹道高度
        type: PropTypes.number, // 弹幕类型
        endAction:PropTypes.func,
        moveWidth: PropTypes.number,
        speed:PropTypes.number,
    }

    static defaultProps = {
        data: {},
        line: 0,
        heightOfLine: UI.size.screenHeight / 9 - UI.lineHeight.regular - 1, // 弹道距离父视图上边界的距离
        type: 1,
        endAction:null,
        moveWidth:Dimensions.get('window').height,
        speed:20000,
    }

    componentDidMount=()=>{
        this.action();
    }

    shouldComponentUpdate() {
        return false;
    }

    action =()=>{
        Animated.timing(this.state.positionValue, {
            toValue: 1,
            duration: this.props.speed,
            easing: Easing.linear,
            useNativeDriver:true,
        }).start(()=>{
            if(this.props.endAction){
                this.props.endAction(this.props.data);
            }
        });
    }

    getTop = () => {
        const { line, heightOfLine } = this.props;
        return heightOfLine * line;
    }

    renderTextType = () => {
        const { data } = this.props;
        const { title } = data;
        this.width = UI.fontSize.regular * title.length + 100;
        const { userId , messageType } = data;
        let messageText = title;
        let textColor = "#ffffff";
        if (messageType) {
            if (api.d.user && api.d.user.id && userId && userId == api.d.user.id && messageType == 'text') {
                textColor = global_mainColor.mainColor;
            }else if (messageType == 'joinUser'){
                textColor = "#fbcf45";
            }else if (messageType == 'redPer'){
                textColor = "#ff2832";
                messageText = '🧧['+messageText+']';
            }
        }

        const top = this.getTop();
        // textDecorationLine:isMine ? 'underline':'none'
        return (
            <Animated.View
                style={[styles.view, {transform:([{translateX:this.state.positionValue.interpolate({
                            inputRange:[0,1],
                            outputRange:[0,-this.props.moveWidth - this.props.moveWidth/2]
                        })}]), top, width: this.width, right: -this.width }]}
                removeClippedSubviews={true}
                ref={a => this.view = a}
            >
                <TextView numberOfLines={1} style={{fontSize:16,color:textColor}}>{messageText}</TextView>
            </Animated.View>
        )
    }

    renderImageType = () => {
        const { data } = this.props;
        const { title } = data;
        this.width = UI.fontSize.regular * title.length + imageWidth;
        const top = this.getTop();
        return (
            <Animated.View style={[styles.imageView, {transform:([{translateX:this.state.positionValue.interpolate({
                        inputRange:[0,1],
                        outputRange:[0,-this.props.moveWidth - this.props.moveWidth/2]
                    })}]), top, width: this.width, left: -this.width }]}
                removeClippedSubviews={true}
                ref={a => this.view = a}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Image style={styles.image} />
                    <TextView numberOfLines={1} >{title}</TextView>
                </View>
            </Animated.View>
        )
    }

    render() {
        console.debug('[BarrageItem]')
        const { type } = this.props;
        switch (type) {
            case 1:
                return this.renderTextType();
                break;
            case 2:
                return this.renderImageType();
                break;
            default:
                return this.renderTextType();
                break;
        }
    }
}

const styles = StyleSheet.create({
    view: {
        overflow: 'hidden',
        position: 'absolute',
        // borderWidth: 1,
    },
    text: {
        backgroundColor: 'red',
        fontSize: UI.fontSize.regular,
        lineHeight: UI.lineHeight.regular,
    },
    imageView: {
        overflow: 'hidden',
        position: 'absolute',
        flexDirection: 'row',
        // borderWidth: 1,
    },
    image: {
        width: imageWidth,
        height: imageWidth,
        backgroundColor: 'red',
        borderRadius: 10,
    },
    welcome: {
        fontSize: 20,
        textAlign: 'center',
        margin: 10,
    },
    instructions: {
        textAlign: 'center',
        color: '#333333',
        marginBottom: 5,
    },
});
