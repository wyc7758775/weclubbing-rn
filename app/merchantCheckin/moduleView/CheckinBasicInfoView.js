import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import util from "../../core/util";
import TextView from "../../component/TextView";
import TextInput from "../../component/textinput";
import api from "../../core/api";
import ArrowRight from "../../component/ArrowRight";


import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//入驻页-基本信息view 名称，行业，联系电话
class CheckinBasicInfoView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            name:'',
            shortName:'',
            tagCode:'',
            tagName:'',
            inputPhone:'',
        }
    }

    static defaultProps = {
        checkinType:CheckinConstant.merchant,   //入驻类型
    };

    props : {
        checkinType:PropTypes.number,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    getData = () => {
        return {
            name:this.state.name,
            shortName:this.state.shortName,
            tagCode:this.state.tagCode,
            tagName:this.state.tagName,
            inputPhone:this.state.inputPhone,
        };
    }

    btnInputName = () => {
        this.openView('MerchantEnterInputName',{name:this.state.name, shortName:this.state.shortName, onPress:this.inputName});
    }

    inputName = (name, shortName) => {
        this.setState({name:name, shortName:shortName});
    }

    btnSelectTag = (title) => {
        var params = {select:this.selectTag, bIsExitViewAfterSelect:true, title:title};
        if (this.props.checkinType == CheckinConstant.official) {
            params.bOnlyOffice = true;
        }else {
            params.bNotOffice = true;
        }
        this.openView('TagListMerChant', params);
    }

    selectTag = (data) => {
        if (data) {
            this.setState({tagCode:data.code, tagName:data.name});
        }
    }

    render() {
        var nameStr = '企业名称';
        var tagNameStr = '经营行业';
        if (this.props.checkinType == CheckinConstant.merchant) {
            nameStr = '企业名称';
            tagNameStr = '经营行业';
        }else if (this.props.checkinType == CheckinConstant.channel) {
            nameStr = '品牌名称';
            tagNameStr = '经营行业';
        }else if (this.props.checkinType == CheckinConstant.personal365) {
            nameStr = '商家名称';
            tagNameStr = '经营行业';
        }else if (this.props.checkinType == CheckinConstant.official) {
            nameStr = '名称';
            tagNameStr = '类型';
        }else if (this.props.checkinType == CheckinConstant.ultimate) {
            nameStr = util.UltimateStringName + '名称';
            tagNameStr = '经营行业';
        }

        return(
            <View style={{width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                <TouchableOpacity style={{height:Display.w1(48), width:'100%'}} onPress={press.onPress(this.btnInputName)}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinName.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{nameStr}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(200)}} numberOfLines={1}>{this.state.name}</TextView>
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                </TouchableOpacity>
                <TouchableOpacity style={{height:Display.w1(48), width:'100%'}} onPress={press.onPress(this.btnSelectTag, tagNameStr)}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinCategory.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>{tagNameStr}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10), maxWidth:Display.w1(200)}} numberOfLines={1}>{this.state.tagName}</TextView>
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{marginLeft:Display.w1(8), backgroundColor:'#eeeeee', height:0.5}}/>
                </TouchableOpacity>
                <View style={{height:Display.w1(48), width:'100%'}}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinPhone.png')}/>
                        <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(12)}}>联系方式</TextView>
                        <View style={styles.flex}/>
                        <View style={{marginRight:Display.w1(12), backgroundColor:'#eeeeee', height:Display.w1(15), width:1}}/>
                        <View style={[styles.line, styles.middle]}>
                            <TextInput underlineBottom={5} placeholder="请输入电话" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (phone) => {
                                           this.setState({inputPhone:phone});
                                       } } keyboardType="numeric" value={this.state.inputPhone}
                                       style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#37424D', marginRight:Display.w1(10)}]}
                            />
                        </View>
                    </View>
                </View>
            </View>
        )
    }

}

export default CheckinBasicInfoView;
