/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image,TouchableOpacity} from "react-native";
import styles from "../core/styles";
import constant from "../core/constant";
import Display from "../core/Display";
import TextView from "../component/TextView";
import EmptyConstant from "./EmptyConstant";
import util from "./uitl";

class NomalEmpty extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        width:"100%",
        height:constant.WINDOW.width,
        noticeString:'数据空空如也',
        fontSize:14,
        fontColor:"#2E6DFF",
        emptyType:EmptyConstant.EMPTY_NOMAL,
        callBack: null,
    };
    props : {
        width:PropTypes.string,
        height:PropTypes.string,
        noticeString:PropTypes.string,
        fontSize:PropTypes.number,
        fontColor:PropTypes.string,
        emptyType:PropTypes.string,
        callBack:PropTypes.func,
    };
    render() {
        let { emptyType,callBack } = this.props;
        let source = util.typeFile(emptyType);
        let msg = util.typeText(emptyType);
        return (
            <TouchableOpacity activeOpacity={0.9} onPress={
                ()=>{
                    if(callBack){
                        callBack();
                    }
                }
            } style={[styles.centerView,{height:this.props.height,width:this.props.width}]}>
                <Image source={source} style={{width:Display.w1(120),height:Display.w1(120)}}></Image>
                <View style={[{margin:Display.w1(16)}]}>
                    <TextView style={{fontSize:this.props.fontSize,color:this.props.fontColor}}>{msg}</TextView>
                </View>
            </TouchableOpacity>
        );
    }
}
export default NomalEmpty;
