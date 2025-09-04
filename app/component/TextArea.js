/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View} from "react-native";
import styles from '../core/styles';
import TextInput from "../component/textinput";
import util from "../core/util";

class TextArea extends Component<{}> {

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
        borderColor:'#dddddd',
        minHeight:98,
        maxLength:100,
        borderRadius:8,
        number:200,
        textAlignVertical:'top',
        backgroundColor: '#fbfbfb',
    }

    props : {
        borderWidth:PropTypes.number,
        borderColor:any,
        minHeight:PropTypes.number,
        maxLength:PropTypes.number,
        textAlignVertical:PropTypes.string,
        borderRadius:PropTypes.number,
        number:PropTypes.number,
        style:any,
        backgroundColor: PropTypes.string,
    };

    render() {
        return (
            <TextInput {...this.props}
                       allowFontScaling = {false}
                       multiline={true}
                       onContentSizeChange={this.onContentSizeChange}
                       underlineColorAndroid="transparent"
                       ref={(ref)=>{
							this.textInput=ref;
                       }}
                       style={[
                           this.props.style ? this.props.style : {flex: 1,
                               height: 40,
                               fontSize: 14,
                               color:'#858C96'},
                           {
                               borderWidth:this.props.borderWidth,
                               borderRadius:this.props.borderRadius,
                               borderColor:this.props.borderColor,
                               backgroundColor: this.props.backgroundColor,
                               height:Math.max(this.props.minHeight, this.state.inputHeight),
                               textAlignVertical:this.props.textAlignVertical,
                           }
                        ]} />
        );
    }
}
export default TextArea;
