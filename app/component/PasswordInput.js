import React, {Component,} from 'react';
import {StyleSheet, View, TextInput, TouchableHighlight, InteractionManager, Keyboard,Clipboard} from 'react-native';

import PropTypes from 'prop-types';
import press from '../core/press';
import Display from '../core/Display';

const inputItemWidth = Display.w1(44);
const inputItemHeight = Display.w1(44);

export default class PasswordInput extends Component {


    static propTypes = {
        iconStyle: PropTypes.any,
        maxLength: TextInput.propTypes.maxLength.isRequired,
        onChange: PropTypes.func,
        onEnd: PropTypes.func,
        autoFocus: PropTypes.bool,
    };

    static defaultProps = {
        autoFocus: false,            //渲染后自动聚焦
        onChange:null,
        onEnd:null,
    };

    constructor(props){
        super(props);
        this.keyboardDidShowListener = null;
        this.keyboardDidHideListener = null;
    }

    state = {
        text: ''
    };

    componentDidMount() {
        //监听键盘弹出事件
        // this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow',
        //     this.keyboardDidShowHandler.bind(this));
        //监听键盘隐藏事件
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide',
            this.keyboardDidHideHandler.bind(this));
    }
    componentWillUnmount() {
        //卸载键盘弹出事件监听
        // if(this.keyboardDidShowListener != null) {
        //     this.keyboardDidShowListener.remove();
        // }
        //卸载键盘隐藏事件监听
        if(this.keyboardDidHideListener != null) {
            this.keyboardDidHideListener.remove();
        }
    }

    //键盘弹出事件响应
    keyboardDidShowHandler=(event)=> {
    }

    //键盘隐藏事件响应
    keyboardDidHideHandler=(event)=> {
        if (this.refs.textInput) {
            this.refs.textInput.blur();
        }
    }


    render(){
        return(
            <TouchableHighlight
                onPress={press.onPress(this.textInputFocus)}
                activeOpacity={1}
                underlayColor='transparent'>
                <View style={[styles.container]} >
                    <TextInput
                        style={{height:inputItemHeight,zIndex:99,top:inputItemHeight + 1600, position:'absolute',width:inputItemWidth*this.props.maxLength,opacity:1}}
                        ref='textInput'
                        maxLength={this.props.maxLength}
                        autoFocus={this.props.autoFocus}
                        keyboardType="numeric"
                        secureTextEntry={true}
                        caretHidden={true}
                        value={this.state.text}
                        onChangeText={
                            (text) => {
                                this.setState({text});
                                if (this.props.onChange){
                                    this.props.onChange(text);
                                }
                                if (text.length === this.props.maxLength){
                                    if (this.props.onEnd){
                                        this.props.onEnd(text);
                                    }
                                }
                            }
                        }
                    />
                    {
                        this._getInputItem()
                    }
                </View>
            </TouchableHighlight>
        )
    }

    clearText(isBlur){
        if (this.refs.textInput){
            if (isBlur) {
                this.refs.textInput.blur();
            }
            this.setState({text:''});
        }
    }

    _getInputItem(){
        let inputItem = [];
        let {text}=this.state;
        for (let i = 0; i < parseInt(this.props.maxLength); i++) {
            inputItem.push(
                <View key={i} style={[styles.inputItem, {marginLeft:i == 0 ? 0 : Display.w1(4)}]}>
                {
                    i < text.length ?
                        <View style={[styles.iconStyle]}>
                        </View>
                        :
                        null
                }
                </View>
            )
        }
        return inputItem;
    }

    textInputFocus = () => {
        if (this.refs.textInput){
            this.refs.textInput.focus();
            //this.refs.textInput.selection
        }
    }
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        flexDirection: 'row',
        backgroundColor: '#fff'
    },
    inputItem: {
        height: inputItemHeight,
        width: inputItemWidth,
        backgroundColor:'#D8D8D820',
        borderRadius:8,
        justifyContent: 'center',
        alignItems: 'center'
    },
    iconStyle: {
        width: Display.w1(8),
        height: Display.w1(8),
        backgroundColor: '#37424D',
        borderRadius: Display.w1(8),
    },
});
