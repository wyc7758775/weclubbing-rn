import NavView from "../../../../../core/NavView";
import PropTypes from "prop-types";
import Toast from "react-native-root-toast";
import api from "../../../../../core/api";
import {DeviceEventEmitter, Image, TouchableOpacity, View} from "react-native";
import Display from "../../../../../core/Display";
import styles from "../../../../../core/styles";
import TextView from "../../../../../component/TextView";
import React from "react";
import ImageCache
    from "../../../../../component/ImageCache";

export default class ApplyOfView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            selected:false,
        };
    }

    componentWillReceiveProps(nextProps) {
        // let selected = nextProps.allSelected;
        // this.setState({ selected: selected });
    }

    static defaultProps = {
        data:null,
        type:0,
        index:0,
        onPress:null,
        slected:false,
        state:null,
    };

    props : {
        data:any,
        type:any,
        slected:PropTypes.bool,
        onPress:PropTypes.func,
        index:PropTypes.number,
        state:any,
    };

    _chatNameClick=(data)=> {
        if (this.props.onPress) {
            this.props.onPress(data);
        }
    }

    _prompt =()=> {
        Toast.show('群内已有该成员，无法选择', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImUserInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            this.openView('IMSingleChatPage', {data:data});
        }
    }

    HuanXinImUserInfoError  = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    del = () => {
        if (this.props.data && api.d.user) {
            api.productAgentCancelAll({agentCode: api.d.user.merchantCode, storeCode:this.props.data.storeCode}, this.productAgentCancelAllSuccess, this.productAgentCancelAllError);
        }
    }

    productAgentCancelAllSuccess = (status, resultCode, message, data) => {
        Toast.show('取消代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("GroupForAgencyApply");
        DeviceEventEmitter.emit("GroupForAgency");
    }

    productAgentCancelAllError = (status, resultCode, message, data) => {
        Toast.show('取消代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    render() {

        if (this.props.data == '' || this.props.data == undefined || this.props.data == null){
            return null;
        }

        let data = this.props.data;
        return(
            <TouchableOpacity style={{width:'100%',backgroundColor:'#ffffff'}} onPress={()=> {this._chatNameClick(this.props.index)}}>
                <View style={[styles.line,styles.middle,{width:Display.w1(347),height:Display.w1(80),backgroundColor:'#ffffff',marginLeft:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{height:Display.w1(48)}]}>
                        <View>
                            {
                                this.props.slected ?
                                    <Image source={require('../../../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                    :
                                    <Image source={require('../../../../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                            }
                        </View>
                        <View style={{marginLeft:Display.w1(10)}}>
                            <ImageCache width={Display.w1(48)} height={Display.w1(48)} source={api.toSource(data.headimg ? data.headimg : '')} borderRadius={8}/>
                        </View>
                        <View style={{marginLeft:Display.w1(10)}}>
                            <View style={[styles.line,styles.middle]}>
                                <View style={[styles.middle]}>
                                    <TextView numberOfLines={1} style={[styles.fontTitle16,{color:'#323232', maxWidth: Display.w1(168)}]}>{data.name ? data.name : ''}</TextView>
                                </View>
                            </View>
                            {/*<TextView style={[styles.fontTitle14,{color:'#a0a0a0',marginTop:10}]}>{tagName}</TextView>*/}
                        </View>
                    </View>
                    <View style={[styles.flex]}/>
                    {/*<View style={[{height:Display.w1(48),borderWidth:1}]}>*/}
                    {/*    <TextView numberOfLines={1} style={[styles.fontTitle12,{color:'#858C96'}]}>{'已同意'}</TextView>*/}
                    {/*</View>*/}
                </View>
                <View style={styles.flex}/>
                <View style={[{width:'100%',height:1,backgroundColor:'#F1F2F5'}]}></View>
            </TouchableOpacity>
        );
    }

}
