import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, Platform, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import TextInput from "../../component/textinput";
import util from "../../core/util";


import Toast from "react-native-root-toast";
import CheckinConstant from "../CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//负责人信息view 名称，联系电话
class MerchantInchargeInfoView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            incharge:'',
            inchargePhone:'',
        }

        this.setDefault = true;
    }

    static defaultProps = {
        onSetStateFunc:null,
        onPressAudit:null,
        data:null,
    };

    props : {
        onSetStateFunc:PropTypes.func,
        onPressAudit:PropTypes.func,
        data:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
        if(nextProps.data && this.setDefault) {
            if (nextProps.data.incharge && !this.state.incharge) {
                this.setState({incharge:nextProps.data.incharge});
            }
            if (nextProps.data.inchargePhone && !this.state.inchargePhone) {
                this.setState({inchargePhone:nextProps.data.inchargePhone});
            }
            if (this.props.onSetStateFunc) {
                this.props.onSetStateFunc();
            }
            this.setDefault = false;
        }
    }

    getData = () => {
        return {
            incharge:this.state.incharge,
            inchargePhone:this.state.inchargePhone,
        };
    }

    render() {
        let inchargeTips = null;
        let inchargePhoneTips = null;
        if (this.props.data) {
            if (this.props.data.inchargeAudit == CheckinConstant.auditStatusFail) {
                inchargeTips = <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4),marginLeft:Display.w1(5)}]} onPress={press.onPress(this.props.onPressAudit, 'incharge')}>
                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                </TouchableOpacity>

            }else if (this.props.data.inchargeAudit == CheckinConstant.auditStatusProgress) {
                inchargeTips = <TextView style={{fontSize:12, color:'#FF3B30', marginLeft:Display.w1(5)}}>审核中</TextView>

            }else if (this.props.data.incharge === null || this.props.data.incharge === undefined || this.props.data.incharge === '') {
                inchargeTips = <TextView style={{fontSize:12, color:'#FF3B30', marginLeft:Display.w1(5)}}>未填写</TextView>

            }

            if (this.props.data.inchargePhoneAudit == CheckinConstant.auditStatusFail) {
                inchargePhoneTips = <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(4),marginLeft:Display.w1(5)}]} onPress={press.onPress(this.props.onPressAudit, 'inchargePhone')}>
                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                    <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                </TouchableOpacity>

            }else if (this.props.data.inchargePhoneAudit == CheckinConstant.auditStatusProgress) {
                inchargePhoneTips = <TextView style={{fontSize:12, color:'#FF3B30', marginLeft:Display.w1(5)}}>审核中</TextView>

            }else if (this.props.data.inchargePhone === null || this.props.data.inchargePhone === undefined || this.props.data.inchargePhone === '') {
                inchargePhoneTips = <TextView style={{fontSize:12, color:'#FF3B30', marginLeft:Display.w1(5)}}>未填写</TextView>

            }
        }

        return(
            <View style={{width:Display.w1(359),borderRadius:12,backgroundColor:"#ffffff"}}>
                <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                    <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinHead.png')}/>
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>负责人姓名</TextView>
                    {
                        inchargeTips
                    }
                    <View style={styles.flex}/>
                    <TextInput underlineBottom={5} placeholder="负责人姓名" placeholderTextColor={"#a0a0a0"}
                               onChangeText={ (name) => {
                                   this.setState({incharge:name}, this.props.onSetStateFunc);
                               }}  value={this.state.incharge}
                               maxLength={30}
                               style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#323232', marginRight:Display.w1(10)}]}
                    />
                </View>
                <View style={{width:Display.w1(343), height:0.5, backgroundColor:'#EEEEEE', marginLeft:Display.w1(16)}}/>
                <View style={[styles.line, styles.middle, styles.flex, {height:Display.w1(48), paddingLeft:Display.w1(16), paddingRight:Display.w1(8)}]}>
                    <Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../../img/merchant/checkinPhone.png')}/>
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>负责人电话</TextView>
                    {
                        inchargePhoneTips
                    }
                    <View style={styles.flex}/>
                    <TextInput underlineBottom={5} placeholder="绑定的手机号" placeholderTextColor={"#a0a0a0"}
                               onChangeText={(content) => {
                                   var re = /^[0-9]*$/;
                                   if(Platform.OS === 'android'){
                                       let cont = util.removeEmpty(content);
                                       if(re.test(cont)){
                                           this.setState({inchargePhone: cont}, this.props.onSetStateFunc);
                                       }
                                   }else{
                                       let inputValue = '';
                                       try{
                                           inputValue = util.removeEmpty(content);
                                           this.setState({inchargePhone: inputValue}, this.props.onSetStateFunc);
                                       }catch (e) {

                                       }
                                   }
                               }}
                               keyboardType="numeric" value={this.state.inchargePhone}
                               maxLength={15}
                               style={[{textAlign:'right', width:Display.w1(110), fontSize: 14, color:'#323232', marginRight:Display.w1(10)}]}
                    />
                </View>
            </View>
        )
    }

}

export default MerchantInchargeInfoView;
