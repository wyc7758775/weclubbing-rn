/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image,} from "react-native";
import styles from "../core/styles";
import constant from "../core/constant";
import Display from "../core/Display";
import TextView from "../component/TextView";
class ShoppingCartEmpty extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        width:"100%",
        height:constant.WINDOW.width,
        noticeString:'数据空空如也',
        fontSize:14,
    };
    props : {
        width:PropTypes.string,
        height:PropTypes.string,
        noticeString:PropTypes.string,
        fontSize:PropTypes.number,

    };
    render() {
        return (
            <View style={[styles.centerView,{height:this.props.height,width:this.props.width}]}>
                <Image source={require("../img/empty/default_page_goods.png")} style={{width:Display.w1(120),height:Display.w1(120)}}></Image>
                <View style={[{margin:Display.w1(16)}]}>
                    <TextView style={{fontSize:this.props.fontSize,color:"#5fa4e9"}}>{this.props.noticeString}</TextView>
                </View>
            </View>
        );
    }
}
export default ShoppingCartEmpty;