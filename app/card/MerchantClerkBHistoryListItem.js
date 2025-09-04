/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";

class MerchantClerkBHistoryListItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image:null,
            name:null,
            user:null,
            isNew:true,
        };
        this.clerkImgUrl ="";
    }

    info = () => {

    };
    componentDidMount() {

    }

    static defaultProps = {
        data:null,
        onPress:null,
        moreTouch:null,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        moreTouch:PropTypes.func,

    };

    more =()=>{
        if(this.props.moreTouch){
            this.props.moreTouch(this.props.data,this.clerkImgUrl);
        }
    }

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
        var company = "";
        if(this.props.data && this.props.data.merchantName){
            company = this.props.data.merchantName;
        }

        var addr = "";
        if(this.props.data && this.props.data.addr){
            addr = this.props.data.addr;
        }

        if(this.props.data && this.props.data.merchantAddr){
            if(addr == ""){
                addr = this.props.data.merchantAddr;
            }
        }

        var headimg = "";
        if(this.props.data && this.props.data.headimg){
            headimg = api.toSource(this.props.data.headimg);
        }

        var phone = "号码";
        if(this.props.data && this.props.data.phone){
            phone = this.props.data.phone;
        }



        return (
            <TouchableOpacity
                ref={(ref) => { this.clerkView = ref; }}
                onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9}  style={[{
                height:Display.w1(150),
                borderRadius:8,
                backgroundColor:"#ffffff",
                borderWidth:1,
                borderColor:"#eeeeee",
                marginLeft:Display.w1(15),marginRight:Display.w1(15)
            }]}>
                <View style={{marginTop:Display.w1(30),marginLeft:Display.w1(24),marginRight:Display.w1(90)}}>
                    <View style={[styles.line]}>
                        <ImageCache thumbnailRatio={1} width={Display.w1(90)} height={Display.w1(90)} borderRadius={4} source={headimg}/>

                        {/*<Image style={{width:Display.w1(90),height:Display.w1(90),borderRadius:Display.w1(45)}} source={headimg} />*/}
                        <View style={[{backgroundColor:"#ffffff",marginLeft:Display.w1(15)}]} >
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16,{paddingRight:5}]}>{mName}</TextView>
                            <TextView style={[styles.fontNomal12,{marginTop:Display.w1(12)}]}>{role}</TextView>
                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={[styles.fontNomal12,{marginTop:Display.w1(12),paddingRight:5}]}>{}</TextView>
                        </View>
                    </View>
                </View>
                <View style={[styles.absolute,styles.line,{marginTop:Display.w1(30)}]}>
                    <View style={{width:10}}></View>
                    <View style={[styles.flex]}></View>
                    <TextView style={[styles.fontDeep12,{marginRight:10}]}>{phone}</TextView>
                </View>
            </TouchableOpacity>
        );
    }
}

export default MerchantClerkBHistoryListItem;