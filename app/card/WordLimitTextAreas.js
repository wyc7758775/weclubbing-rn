import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Platform} from 'react-native';

import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TextViews from "./TextViews";
import TextArea from "../component/TextArea";
import util from "../core/util";
class WordLimitTextAreas extends Component {
    constructor(props) {
        super(props);
        this.state = {
            content: "",
            string: `${this.props.placeholderContent.length}/${this.props.maxLength}`
        };
    }

    props : {
        style:any,
        maxLength:PropTypes.number,
        onPressChangeText:PropTypes.func,
        borderWidth:PropTypes.number,
        backgroundColor: PropTypes.string,
        borderColor: PropTypes.string,
        placeholderTextColor: PropTypes.string,
        placeholderContent: PropTypes.string
    };
    static defaultProps = {
        style:null,
        onPressChangeText:null,
        placeholderString:'请填写服务简介',
        maxLength:100,
        borderWidth:1,
        backgroundColor: '#001D61',
        borderColor: '#001D61',
        placeholderTextColor: '#ffffff',
        placeholderContent: ''
    }

    setContent = (content) =>{
        if (content){
            var introLimitStr = ''+content.length+'/'+this.props.maxLength;
            this.setState({content:content, string:introLimitStr});
        }
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.placeholderContent !== this.props.placeholderContent) {
            this.setState({
                string: `${nextProps.placeholderContent.length}/${this.props.maxLength}`
            })
        }
    }

    render() {
        return (
            <View
                style={{ flex: 1, flexDirection: 'column',paddingBottom:9}}>
                    {
                        Platform.OS === 'android' ?
                            <TextViews
                                onChangeText={
                                    (text) => {
                                        if (this.props.onPressChangeText){
                                            this.props.onPressChangeText(text)
                                        }
                                        var introLimitStr = ''+text.length+'/'+this.props.maxLength;
                                        this.setState({content:text, string:introLimitStr});
                                    }}
                                placeholder={this.props.placeholderString}
                                backgroundColor={this.props.backgroundColor}
                                maxLength={this.props.maxLength}
                                value={this.state.content || this.props.placeholderContent}
                                borderWidth={this.props.borderWidth}
                                borderColor={this.props.borderColor}
                                placeholderTextColor={this.props.placeholderTextColor}
                                style={this.props.style ? this.props.style :  {
                                    flex: 1,
                                    height: 40,
                                    fontSize: 13,
                                    color:'#999999',
                                }}
                                {...this.props}
                            />
                            :
                            <TextViews
                                onChangeText={
                                    (text) => {
                                        if (this.props.onPressChangeText){
                                            this.props.onPressChangeText(text);
                                        }
                                        var introLimitStr = ''+text.length+'/'+this.props.maxLength;
                                        this.setState({content:text, string:introLimitStr});
                                    }}
                                placeholder={this.props.placeholderString}
                                backgroundColor={this.props.backgroundColor}
                                maxLength={this.props.maxLength}
                                value={this.state.content || this.props.placeholderContent}
                                style={this.props.style ? this.props.style : {
                                    flex: 1,
                                    height: 40,
                                    fontSize: 13,
                                    color:'#999999',
                                }}
                                minHeight={80}
                                borderWidth={this.props.borderWidth}
                                borderColor={this.props.borderColor}
                                placeholderTextColor={this.props.placeholderTextColor}
                                blurOnSubmit={true}
                                returnKeyType ='done'
                                {...this.props}
                            />
                    }
                <View style={[styles.absolute, {bottom:0, right:5, marginTop: 5, paddingBottom: 5}]}>
                    <TextView style={{fontSize:10, color: "#A0A0A0"}}>{this.state.string}</TextView>
                </View>
            </View>
        );
    }
}

export default WordLimitTextAreas;
