import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, Platform } from 'react-native';

import styles from "../core/styles";
import TextView from "../component/TextView";
import TextArea from "../component/TextArea";

class WordInput extends Component {
    constructor(props) {
        super(props);
        this.state = {
            content: this.props.contentSrc ? this.props.contentSrc : "",
            string: this.props.contentSrc ? this.props.contentSrc.length + '/' + this.props.maxLength : '0/' + this.props.maxLength,
        };
    }

    props: {
        style: any,
        maxLength: PropTypes.number,
        onPressChangeText: PropTypes.func,
        placeholderString: PropTypes.string,
        contentSrc: PropTypes.string,
        borderWidth: PropTypes.number,
    };
    static defaultProps = {
        style: null,
        onPressChangeText: null,
        placeholderString: '请填写服务简介',
        contentSrc: "",
        maxLength: 100,
        borderWidth: 1,
    };

    setContentArea = (content) => {
        if (content && Platform.OS === 'android') {
            var introLimitStr = '' + content.length + '/' + this.props.maxLength;
            this.setState({ content: content, string: introLimitStr });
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
                                    if (this.props.onPressChangeText) {
                                        this.props.onPressChangeText(text);
                                    }
                                    var introLimitStr = '' + text.length + '/' + this.props.maxLength;
                                    this.setState({ content: text, string: introLimitStr });
                                }}
                            placeholder={this.props.placeholderString}
                            maxLength={this.props.maxLength}
                            value={this.state.content}
                            borderWidth={this.props.borderWidth}
                            style={this.props.style ? this.props.style : styles.edit}
                        />
                        :
                        <TextArea
                            onChangeText={
                                (text) => {
                                    if (this.props.onPressChangeText) {
                                        this.props.onPressChangeText(text);
                                    }
                                    var introLimitStr = '' + text.length + '/' + this.props.maxLength;
                                    this.setState({ content: text, string: introLimitStr });
                                }}
                            placeholder={this.props.placeholderString}
                            maxLength={this.props.maxLength}
                            value={this.state.content}
                            style={this.props.style ? this.props.style : styles.edit}
                            borderWidth={this.props.borderWidth}
                            blurOnSubmit={true}
                            returnKeyType='done'
                        />
                }
                <View style={[styles.absolute, { bottom: 5, right: 5, marginTop: 5 }]}>
                    <TextView style={{ color: '#8d8d8d', fontSize: 10 }}>{this.state.string}</TextView>
                </View>
            </View>
        );
    }
}

export default WordInput;
