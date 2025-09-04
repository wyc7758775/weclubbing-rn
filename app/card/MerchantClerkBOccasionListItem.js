/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";

class MerchantClerkBOccasionListItem extends Component<{}> {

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

        var data = this.props.data;
        var groupName = data.groupName;

        // var situation = data.situation;
        // if (!situation) {
        //     return null;
        // }
        //
        // var isMineOccasion = false;
        // if (situation.userId == api.d.user.id) {
        //     isMineOccasion = true;
        // }

        var creatTimeStr = util.format(new Date(data.createdTime), "YYYY年MM月DD日 HH:mm:ss");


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

        var phone = "号码";
        if(this.props.data && this.props.data.phone){
            phone = this.props.data.phone;
        }

        var headImagView = "";
        if(this.props.data && this.props.data.headimg){
            headImagView = this.props.data.headimg;
        }

        return (

            <TouchableOpacity onPress={press.onPress(this.onPressDetails)} style={[styles.line, styles.middle, {marginTop:Display.w1(15), marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                <View style={{width:Display.w1(80), height:Display.w1(80), borderRadius:4, backgroundColor: "#eeeeee"}}>
                    {/*<Image source={api.toSource(headImagView)} style={{width:Display.w1(80), height:Display.w1(80), borderRadius:4}}></Image>*/}
                    <ImageCache thumbnailRatio={1} width={Display.w1(80)} height={Display.w1(80)} borderRadius={Display.w1(4)} source={api.toSource(headImagView)}/>

                </View>
                <View style={{marginLeft:Display.w1(20), height:Display.w1(80)}}>
                    <TextView style={{width:Display.w1(245), fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={2}>{groupName}</TextView>
                    <View style={styles.flex}/>
                    <View style={[styles.line, styles.bottom]}>
                        <View style={[styles.centerView, {paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderWidth:1, borderRadius:2, borderColor:"#a0a0a0"}]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'我创建的'}</TextView>
                        </View>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:10, color:'#a0a0a0'}}>{creatTimeStr}</TextView>
                    </View>
                </View>
            </TouchableOpacity>

        );
    }
}

export default MerchantClerkBOccasionListItem;