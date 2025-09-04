import React, {Component} from 'react';
import NavView from "../core/NavView";
import PropTypes from 'prop-types';

import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
import util from "../core/util";
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";


import Toast from "react-native-root-toast";
import constant from "../core/constant";
import CheckinConstant from "./CheckinConstant";
//import AnalyticsUtil from "../AnalyticsUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//底部菜单弹窗
class BottomMenuPop extends NavView{

    constructor(props) {
        super(props);

        this.state={
            bShowMenuPop:false,
        }
    }

    static defaultProps = {
        strList:[],
        onPressLine:null,
    };

    props : {
        strList:any,
        onPressLine:PropTypes.func,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    show = () => {
        this.setState({bShowMenuPop:!this.state.bShowMenuPop});
    }

    showLineOff = (line) =>{
        if(line >= 0){
            if (this.props.onPressLine) {
                this.props.onPressLine(line);
            }
        }
        this.setState({bShowMenuPop:false});
    }

    render() {
        if (this.state.bShowMenuPop) {
            return(
                <PopupWindow onClose={()=>{
                    this.setState({bShowMenuPop:false});
                }} visible={this.state.bShowMenuPop} mOpacity={1}
                             backgroundColor="#40404030">
                    <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                        <DropDownMenu callback={this.showLineOff} mText = {this.props.strList} timeOut={300}>
                        </DropDownMenu>
                    </View>
                </PopupWindow>
            )
        }else {
            return null;
        }
    }

}

export default BottomMenuPop;
