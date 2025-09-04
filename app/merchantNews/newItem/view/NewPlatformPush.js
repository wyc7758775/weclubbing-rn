'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, Dimensions, DeviceEventEmitter, Clipboard} from 'react-native';

import Toast from "react-native-root-toast";

import api from "../../../core/api";
import styles from "../../../core/styles";
import press from '../../../core/press';
import Display from '../../../core/Display';
import util from '../../../core/util';

import MerchantDeLike from "../../../component/MerchantDeLike";
import TextView from "../../../component/TextView";

import DescriptionView from "./moduleView/DescriptionView";
import MediaGroupView from "./moduleView/MediaGroupView";
import ShareBtnView from "./moduleView/ShareBtnView";

import NewsUtil from "../../NewsUtil";

class NewPlatformPush extends PureComponent<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        onPress:null,
        permissionData:null,
        data:null,
    };

    props : {
        onPress:PropTypes.func,
        permissionData:any,
        data:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
    }

    openLink =()=>{
        if (this.props.onPress) {
            this.props.onPress();
        }
    }

    btnLike = () =>{
        if (this.refLike) {
            this.refLike.click();
        }
    }

    getBottomButtonView = () => {
        if (!this.props.data) {
            return null;
        }

        //限制view高度
        let bottomHeight = NewsUtil.ex_bottomViewHeight;

        let isLike = this.props.data.isLike ? true : false;
        let likeCount = this.props.data.likeCount ? this.props.data.likeCount : 0;

        return (
            <View style={[styles.line, styles.middle, {height:bottomHeight}]}>
                {/*<TouchableOpacity style={[styles.line, styles.middle, {width:Display.w1(80), height:'100%', paddingLeft:Display.w1(16)}]}*/}
                                  {/*onPress={press.onLogin(this.btnLike)}*/}
                {/*>*/}
                    {/*<MerchantDeLike ref={(ref)=>{this.refLike = ref;}} relationId={this.props.data.id} type={"type_merchant_news"} isLike={isLike} num={likeCount}/>*/}
                    {/*<View style={styles.flex}/>*/}
                {/*</TouchableOpacity>*/}
                <ShareBtnView data={this.props.data}/>
            </View>
        );
    }

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }

        let itemHeight = 0;     //item总高度
        let headHeight = 0;
        let marginViewHeight12 = 0;        //间距

        let marginTopLineHeight = NewsUtil.ex_marginTopLineHeight;
        let LineHeight = NewsUtil.ex_LineHeight;

        if (this.props.itemHeightData) {
            if (this.props.itemHeightData.totalHeight) {
                itemHeight = this.props.itemHeightData.totalHeight;
            }
            if (this.props.itemHeightData.merchantHeadHeight) {
                headHeight = this.props.itemHeightData.headHeight;
            }
            if (this.props.itemHeightData.marginViewHeight12) {
                marginViewHeight12 = this.props.itemHeightData.marginViewHeight12;
            }
        }

        return (
            <TouchableOpacity style={{
                width: Display.w1(343),
                backgroundColor: '#fff',
                borderRadius: 12,
                height:itemHeight,
            }} onPress={press.onPress(this.openLink)} activeOpacity={0.9}>
                <View style={{paddingHorizontal:Display.w1(16)}}>
                    <View style={[styles.center, {height:headHeight}]}>
                        <Image style={{height:Display.w1(24), resizeMode:'contain'}} source={require('../../../img/newsItemIcon.png')}/>
                    </View>
                    <View style={{height:LineHeight, backgroundColor:'#EEEEEE'}}/>
                    <View style={{height:marginViewHeight12}}/>
                    <DescriptionView data={this.props.data} ref={(ref)=>{ this.descriptionRef = ref }} itemHeightData={this.props.itemHeightData}/>
                    <MediaGroupView data={this.props.data} itemHeightData={this.props.itemHeightData}/>
                    <View style={{height:LineHeight,marginTop:marginTopLineHeight,backgroundColor:'#f0f0f0'}}/>
                </View>
                {this.getBottomButtonView()}
            </TouchableOpacity>
        );
    }
}

export default NewPlatformPush;
