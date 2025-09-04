/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View} from "react-native";
import TextInput from "../component/textinput"
import styles from '../core/styles';

class TextViews extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = { inputHeight:0 };
        this.textInput = null;
    }

    onContentSizeChange = (event) => {
        var h = 0;
        if(event && event.nativeEvent && event.nativeEvent.contentSize){
            h = event.nativeEvent.contentSize.height;
        }
        this.setState({ inputHeight: h, });
    };

    static defaultProps = {
        borderWidth:1,
        borderColor:'#001D61',
        minHeight:98,
        maxLength:100,
        number:200,
        textAlignVertical:'top',
        backgroundColor: '#001D61',
        placeholderTextColor: '#ffffff'
    }

    props : {
        borderWidth:PropTypes.number,
        borderColor:any,
        minHeight:PropTypes.number,
        maxLength:PropTypes.number,
        textAlignVertical:PropTypes.string,
        number:PropTypes.number,
        placeholderTextColor:PropTypes.string,
        backgroundColor: PropTypes.string
    };

    render() {
        return (
            <TextInput {...this.props}
                       allowFontScaling = {false}
                       multiline={true}
                       onContentSizeChange={this.onContentSizeChange}
                       underlineColorAndroid="transparent"
                       placeholderTextColor={this.props.placeholderTextColor}
                       ref={(ref)=>{
                           this.textInput=ref;
                       }}
                       style={[styles.padding4,
                           {
                               flex: 1,
                               fontSize: 16,
                            //    color: '#ffffff',
                               borderWidth:this.props.borderWidth,
                               backgroundColor: this.props.backgroundColor,
                               height:Math.max(this.props.minHeight, this.state.inputHeight),
                               textAlignVertical:this.props.textAlignVertical,
                           }
                       ]} />
        );
    }
}
export default TextViews;
