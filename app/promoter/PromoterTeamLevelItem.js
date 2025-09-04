/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import styles from '../core/styles';
import TextView from "../component/TextView";
import api from "../core/api";
import press from "../core/press";
import Display from "../core/Display";

class PromoterTeamLevelItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            agentData:null,
        }
    }


    static defaultProps = {
        data:null,
        onPress:null,
        margin:0,
        index:0,

    }

    props : {
        data:any,
        onPress:PropTypes.func,
        margin:PropTypes.num,
        index:PropTypes.num,
    };

    componentDidMount() {

    }
    componentWillUnmount(){

    }

    render() {

        if(!this.props.data){
            return <View/>
        }
        var name = this.props.data.nickname;
        var headimg = this.props.data.headimg;
        var mobile = this.props.data.mobile;
        var promoter = 0;
        if(this.props.data && this.props.data.promoters){
            promoter = this.props.data.promoters;
        }
        var company = 0;
        if(this.props.data && this.props.data.merchants){
            company = this.props.data.merchants;
        }
        var isPartner = false;
        var agentSettleAble = false;
        var namePartner = "个人代理";
        if(this.props.data.partner && this.props.data.partner == 1){
            isPartner = true;
            agentSettleAble = this.props.data.settleAble;
            if(this.props.data.star == 1){
                namePartner = "掌创之星"
            }
        }

        return (
            <TouchableOpacity style={{marginTop:Display.w1(10),backgroundColor:"#ffffff",width:Display.w1(345),borderRadius:4,marginLeft:Display.w1(15),marginRight:Display.w1(15)}} activeOpacity={0.9} onPress={press.onPressProps(this.props)}>
                <View style={[{paddingRight:Display.w1(10),paddingLeft:Display.w1(10),paddingBottom:Display.w1(16),paddingTop:Display.w1(16)}]}>
                    <View style={[styles.line,{width:Display.w1(345)}]}>
                        <Image style={{borderRadius:4,width:Display.w1(40),height:Display.w1(40)}} source={api.toSource(headimg)}></Image>
                        <View style={{marginLeft:Display.w1(10)}}>
                            <TextView style={[styles.fontDeep16]}>{name}</TextView>
                            <TextView style={[styles.fontNomal12,{marginTop:Display.w1(4)}]}>Tel:{mobile}</TextView>
                        </View>
                    </View>
                    <View style={[styles.absolute,{right:0,top:Display.w1(10)}]}>
                        {
                            isPartner?
                                <View style={[styles.middle,styles.line]}>
                                    <TextView style={{color: "rgba(249, 200, 123, 0.95)",fontSize:14}}>{namePartner}</TextView>
                                    {
                                        namePartner == "个人代理" ?
                                            <View style={[styles.centerView, {
                                                opacity: 0.8,
                                                margin: Display.w1(10),
                                                backgroundColor: global_mainColor.mainColor,
                                                paddingLeft: Display.w1(8),
                                                paddingRight: Display.w1(8),
                                                height: Display.w1(16),
                                                borderRadius: Display.w1(10)
                                            }]}>
                                                <TextView style={[styles.fontWhite10]}>{agentSettleAble ? "正式":"临时"}</TextView>
                                            </View>:<View style={{marginRight:Display.w1(16)}}/>
                                    }

                                </View>:
                                <TextView style={[styles.fontBlue14,{marginRight:Display.w1(10)}]}>推广员</TextView>
                        }
                    </View>
                    <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                        <TextView style={[styles.fontNomal12,{marginRight:Display.w1(15)}]}>旗下推广员：{promoter}人</TextView>
                        <TextView style={[styles.fontNomal12]}>入驻企业：{company}家</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}
export default PromoterTeamLevelItem;