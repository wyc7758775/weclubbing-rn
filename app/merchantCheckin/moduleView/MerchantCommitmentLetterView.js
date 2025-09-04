import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import TextInput from "../../component/textinput";
import api from "../../core/api";
import CheckBoxButton from "../../component/CheckBoxButton";


import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";
import IndustryConstant from "../../industry/IndustryConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//合法经营承诺书
class MerchantCommitmentLetterView extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        onSetStateFunc:null,
    };

    props : {
        onSetStateFunc:PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    getCurSelectStatus = () => {
        if (this.checkBoxRef) {
            return this.checkBoxRef.getCurSelectStatus();
        }
        return false;
    }

    render() {

        return(
            <View style={{width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8), height:Display.w1(48)}]}>
                    <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinCertificate.png')}/>
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>合法经营承诺书</TextView>
                    <View style={styles.flex}/>
                    <CheckBoxButton ref={(ref)=>{
                        if (ref) {
                            this.checkBoxRef = ref;
                        }
                    }} onSetStateFunc={this.props.onSetStateFunc}/>
                    <TouchableOpacity onPress={()=>{
                            if (this.checkBoxRef) {
                                this.checkBoxRef.setSelectStatus();
                            }
                    }}>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(4)}}>已阅读并同意</TextView>
                    </TouchableOpacity>
                </View>
                <View style={{width:Display.w1(351), height:0.5, backgroundColor:'#EEEEEE', marginLeft:Display.w1(8)}}/>
                <TouchableOpacity onPress={press.onPress(()=>{ this.openView('HtmlContent',{content:{title:'合法经营承诺书',url:IndustryConstant.link_commitmentLetter}}) })} style={{marginTop:Display.w1(8), marginLeft:Display.w1(16), width:Display.w1(327)}}>
                    <Image style={{width:Display.w1(327), height:Display.w1(123)}} source={require('../../img/merchant/commitmentLetter.png')}/>
                    <View style={[styles.centerView, styles.absolute, {bottom:Display.w1(12), width:'100%'}]}>
                        <View style={[styles.centerView, {width:Display.w1(80), height:Display.w1(28), backgroundColor:global_mainColor.mainColor, borderRadius:Display.w1(28)}]}>
                            <TextView style={{fontSize:12, color:'#fff'}}>点击查看</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
                <View style={{height:Display.w1(16)}}/>
            </View>
        )
    }

}

export default MerchantCommitmentLetterView;
