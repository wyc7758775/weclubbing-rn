/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";

import ImageCache from "../component/ImageCache";
import Divider from "../component/Divider";
import TextView from "../component/TextView";
import Display from "../core/Display";

import ButtonSubmitTask from "../component/ButtonSubmitTask"

class MerchantClerkListItemApply extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image:null,
            name:null,
            user:null,
            isNew:true,
        };
    }

    info = () => {

    };
    componentDidMount() {

    }

    static defaultProps = {
        data:null,
        onPress:null,
        reject:null,
    };

    props : {

        data:any,
        onPress:PropTypes.func,
        reject:PropTypes.func,

    };

    onPressDetails = () => {
        this.props.onPress(this.props.data);
        this.setState({isNew:false});
    }

    render() {

        let mName = "我的名字";
        if(this.props.data && this.props.data.name){
            mName = this.props.data.name;
        }

        var role = "职位";
        if(this.props.data && this.props.data.position){
            role = this.props.data.position;
        }
        var company = "xxx公司";
        if(this.props.data && this.props.data.company){
            company = this.props.data.company;
        }

        var addr = "广西壮族自治区南宁良庆区大沙";
        if(this.props.data && this.props.data.addr){
            addr = this.props.data.addr;
        }

        var headimg = "";
        if(this.props.data && this.props.data.headimg){
            headimg = api.toSource(this.props.data.headimg);
        }

        var phone = "号码";
        if(this.props.data && this.props.data.phone){
            phone = this.props.data.phone;
        }

        var time = '';
        if(this.props.data && this.props.data.modifiedTime){
            time = util.format(this.props.data.modifiedTime);
        }

        return (
            <View style={[{
                height:Display.w1(240),
                borderRadius:8,
                backgroundColor:"#ffffff",
                borderWidth:1,
                borderColor:"#eeeeee",
                marginLeft:Display.w1(15),marginRight:Display.w1(15)
            }]}>
                <View style={{margin:Display.w1(15)}}>
                    <View style={[styles.line, styles.middle]}>
                        {/*<Image style={{width:Display.w1(60),height:Display.w1(60),borderRadius:Display.w1(30)}} source={headimg} />*/}
                        <ImageCache thumbnailRatio={1} width={Display.w1(60)} height={Display.w1(60)} borderRadius={Display.w1(30)} source={headimg}/>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle18,{marginLeft:Display.w1(15),flex:1}]}>{mName}</TextView>
                    </View>
                </View>

                <View style={[styles.line, styles.middle,{backgroundColor:"#ffffff",marginLeft:Display.w1(15),marginRight:Display.w1(15)}]} >
                    <View style={[styles.line, styles.middle]}>
                        <View style={[styles.line,{flex:1}]}>

                            <View style={{marginLeft:Display.w1(10),alignSelf:"flex-end"}}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal16]}>{role}</TextView>
                            </View>
                        </View>
                        <View style={[styles.line,{flex:1}]}>
                            <View style={{flex:1}}>

                            </View>
                            <TextView style={[styles.fontDeep16]}>{phone}</TextView>
                        </View>
                    </View>
                </View>
                <View style={{width:Display.w1(100),paddingLeft:Display.w1(15),paddingTop:Display.w1(10),paddingBottom:Display.w1(15)}}>
                    <Divider backgroundColor={"#eeeeee"}/>
                </View>
                <View style={[styles.line,{marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                    <View style={[{flex:7}]}>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal16]}>{company}</TextView>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal16]}>{addr}</TextView>
                    </View>
                </View>
                <View style={[styles.line,styles.middle,{borderRadius:8,height:Display.w1(53),paddingRight:Display.w1(15),backgroundColor:'#ffffff'}]}>
                    <View style={{flex:1}}></View>
                    <View style={[styles.line]}>
                        <ButtonSubmitTask onPress={this.props.reject} data={this.props.data} tWidth={Display.w1(80)} backgroundColor={global_mainColor.mainColor} borderColor={"#A0A0A0"} colorType={true} other={true} label={"驳回"} />
                    </View>
                    <View style={[styles.line]}>
                        <ButtonSubmitTask onPress={this.props.onPress} data={this.props.data} tWidth={Display.w1(80)} backgroundColor={global_mainColor.mainColor} borderColor={global_mainColor.mainColor} colorType={true} other={true} label={"通过"} />
                    </View>
                </View>
                <View style={[styles.absolute,{top:Display.w1(15),right:Display.w1(15)}]}>
                    {
                        time ?
                            <TextView style={[styles.fontRed12]}>{time}申请</TextView>:null
                    }
                </View>
            </View>
        )
    }
}

export default MerchantClerkListItemApply;