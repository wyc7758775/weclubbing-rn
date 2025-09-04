import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Platform} from 'react-native';

import styles from "../core/styles";
import TextView from "./TextView";
import TextArea from "./TextArea";
import util from "../core/util";

class WordLimitTextArea extends Component {
    constructor(props) {
        super(props);
        let stringLen = 0;
        if (this.props.value && this.props.value.length) {
            stringLen = this.props.value.length;
        }
        this.state = {
            content:this.props.value,
            string: stringLen + '/'+this.props.maxLength,
        };
    }
    componentWillReceiveProps(nextProps) {
        if (nextProps.value !== this.props.value) {
            this.setState({
                content: nextProps.value
            })
        }
    }

    props : {
        style:any,
        maxLength:PropTypes.number,
        onPressChangeText:PropTypes.func,
        placeholderString:PropTypes.string,
        borderWidth:PropTypes.number,
        backgroundColor:PropTypes.string,
        borderRadius:PropTypes.number,
        borderColor:PropTypes.string,
        value:PropTypes.string,
    };
    static defaultProps = {
        style:null,
        onPressChangeText:null,
        placeholderString:'请填写服务简介',
        maxLength:100,
        borderWidth:1,
        backgroundColor:"#fbfbfb",
        borderRadius:8,
        borderColor:"#dddddd",
        value:'',
    };

    setContentArea = (content) =>{
        if (content){
            var introLimitStr = ''+content.length+'/'+this.props.maxLength;
            this.setState({content:content, string:introLimitStr});
        }
    }

    render() {
        return (
            <View style={styles.container}>
                {
                    Platform.OS === 'android' ?
                        <TextArea
                            onChangeText={
                                (text) => {
                                    if (this.props.onPressChangeText){
                                        this.props.onPressChangeText(text);
                                    }
                                    var introLimitStr = ''+text.length+'/'+this.props.maxLength;
                                    this.setState({content:text, string:introLimitStr});
                                }}
                            placeholder={this.props.placeholderString}
                            maxLength={this.props.maxLength}
                            value={this.state.content}
                            borderRadius={this.props.borderRadius}
                            borderWidth={this.props.borderWidth}
                            borderColor={this.props.borderColor}
                            backgroundColor={this.props.backgroundColor}
                            style={this.props.style ? this.props.style : {flex: 1,
                                height: 40,
                                fontSize: 14,
                                color:'#858C96'}}
                        />
                        :
                        <TextArea
                            onChangeText={
                                (text) => {
                                    if (this.props.onPressChangeText){
                                        this.props.onPressChangeText(text);
                                    }
                                    var introLimitStr = ''+text.length+'/'+this.props.maxLength;
                                    this.setState({content:text, string:introLimitStr});
                                }}
                            placeholder={this.props.placeholderString}
                            maxLength={this.props.maxLength}
                            value={this.state.content}
                            style={this.props.style ? this.props.style : {flex: 1,
                                height: 40,
                                fontSize: 14,
                                color:'#858C96'}}
                            borderWidth={this.props.borderWidth}
                            borderColor={this.props.borderColor}
                            borderRadius={this.props.borderRadius}
                            blurOnSubmit={true}
                            backgroundColor={this.props.backgroundColor}
                            returnKeyType ='done'
                        />
                }
                <View style={[styles.absolute, {bottom:0, right:3}]}>
                    <TextView style={{color:this.props.borderColor}}>{this.state.string}</TextView>
                </View>
            </View>
        );
    }
}

export default WordLimitTextArea;
