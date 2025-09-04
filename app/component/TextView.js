/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Platform,PixelRatio,Text} from "react-native";
import util from "../core/util";
class TextView extends Component<{}> {

    constructor(props) {
        super(props);
    }


    static defaultProps = {
        trim:true,
        children:null,
        color:'#FF888888',
        allowFontScaling:Platform.OS === 'android',
        fontSize:14,
        style:{},
    };

    props : {
        trim:PropTypes.bool,
        children:any,
        color:any,
        color:PropTypes.bool,
        fontSize:PropTypes.number,
        style:any,
    };

    //去除字符串的头尾空格
    reset = (c, index, trim) => {
        var arr = [];
        if(c != null){
            if(c instanceof Array) {
                for(var i=0; i< c.length; i++){
                    arr.push(this.reset(c[i], index + 1, index == 0 && (i == 0 || i == c.length - 1)));
                }
            } else if(typeof c == 'string'){
                var ct = c;
                if(index == 0 || trim){
                    ct = ct.trim();
                }
                arr.push(ct);
            } else {
                arr.push(c);
            }
        }
        return arr;
    };

    render() {
        let c = null;
        if(this.props.trim){
            c = this.reset(this.props.children, 0, true);
        } else {
            c = this.props.children;
        }
        //selectable={true} 长按复制
        if(Platform.OS === 'android'){
            let size = this.props.fontSize;
            if(this.props.style && this.props.style.fontSize){
                size = this.props.style.fontSize
                size = util.displayFontSizeLock(size);
                return (
                    <Text {...this.props} allowFontScaling={false}  style={[this.props.style, {fontSize:size,fontFamily:''}]}>{c}</Text>
                );
            }else{
                let style = util.dealFontSizeLock(this.props.style,this.props.fontSize);
                if(style){
                    style.push({fontFamily:''})
                    return (
                        <Text {...this.props} allowFontScaling={false}  style={style}>{c}</Text>
                    );
                }else{
                    return (
                        <Text {...this.props} allowFontScaling={false}  style={[this.props.style, {fontFamily:''}]}>{c}</Text>
                    );
                }

            }

        }else{
            return (
                <Text allowFontScaling={false} {...this.props} style={[this.props.style]}>{c}</Text>
            );
        }

    }
}
export default TextView;