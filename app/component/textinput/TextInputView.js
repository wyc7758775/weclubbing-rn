/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TextInput, Platform} from "react-native";
import util from "../../core/util"
class TextInputView extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            x:0,
            y:0,
            width:0,
            height:0
        };
    }

    static defaultProps = {
        underlineBottom:8,
        underlineColor:"transparent",
        fontSize:14,
    }

    props : {
        underlineBottom:PropTypes.number,
        underlineColor:PropTypes.any,
        fontSize:PropTypes.number,
    };

    onLayoutTextInput =(e) =>{
        this.setState(e.nativeEvent.layout);
    };

    setFocus = () => {
        if (this.ref) {
            this.ref.focus();
        }
    }

    setBlur = () => {
        if (this.ref) {
            this.ref.blur();
        }
    }

    render() {
        let size = null;
        let style = this.props.style;
        // 拷贝后删掉style
        let props = this.props;
        if(Platform.OS === 'android'){
            if(this.props.style && this.props.style.fontSize){
                size = util.displayFontSize(this.props.style.fontSize);
                style = [this.props.style, {fontSize:size}];
            }else{
                let nstyle = util.dealFontSize(this.props.style,14);
                if(!nstyle){
                    style = this.props.style;
                }else{
                    style = nstyle;
                }
            }
            props = util.deepCopy(this.props);
            if(props['style']){
                delete props['style']
            }
        }

        return (
            [
                <TextInput allowFontScaling={Platform.OS === 'android'} key="tivti" {...props}  style={style} underlineColorAndroid="transparent" onLayout={this.onLayoutTextInput}
                     ref={ (ref)=>{
                         this.ref = ref
                     } }

                />,
                <View key="tivv" style={{
                    position:'absolute',
                    left:this.state.x,
                    top:this.state.y + this.state.height - this.props.underlineBottom,
                    width:this.state.width,
                    height:1,
                    backgroundColor:this.props.underlineColor,
                }} />
            ]
        );
    }
}
export default TextInputView;
