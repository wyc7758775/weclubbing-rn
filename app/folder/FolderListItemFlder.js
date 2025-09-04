import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView, DeviceEventEmitter, Dimensions} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//文件夹
class FolderListItemFlder extends Component<{}> {

    constructor(props) {
        super(props);

        this.state={
            iWidth:Display.w1(108),
            iHeight:Display.w1(152),
        }
    }

    static defaultProps = {
        data:null,
        onPress:null,
        onLongPress:null,
        activityCode:null,
        onPressShare:null,
        openDetail:null,
        AnalyticsTypeStr:'',
        selector:null,
        allstatus:false,
    };

    props : {
        data:any,
        onPress:any,
        onLongPress:any,
        activityCode:any,
        onPressShare:any,
        openDetail:any,
        selector:any,
        AnalyticsTypeStr:PropTypes.string,
        allstatus:PropTypes.bool,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }
    oLongPress = () => {
        if(this.props.onLongPress){
            this.props.onLongPress(this.props.data);
        }
    }
    btnShare =()=>{
        if(this.props.onPressShare){
            this.props.onPressShare(this.props.data);
        }
    }
    selector =()=>{
        if(this.props.selector){
            this.props.selector(this.props.data);
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {

    }

    render() {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;

        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)} style={[{width:Display.w1(screenW/4),paddingLeft:Display.w1(15) }]} onLongPress={press.onPress(this.oLongPress)}>
                {/*{*/}
                {/*    this.props.allstatus?<TouchableOpacity onPress={press.onPress(this.selector)} style={[styles.top,styles.line,{width:"100%"}]}>*/}
                {/*        <View style={styles.flex}/>*/}
                {/*        <Image width={Display.w1(20)} height={Display.w1(20)} style={{resizeMode:'cover',marginTop:Display.w1(3),marginRight:Display.w1(3)}} source={data.selector?require("../img/folder/selector.png"):require("../img/folder/no_selector.png")}/>*/}
                {/*    </TouchableOpacity>: null*/}
                {/*}*/}

                {/*<View style={[styles.top, {width: "100%",height: Display.w1(20)}]}/>*/}
                <View style={styles.centerView}>
                    <Image style={{width: Display.w1(56),height: Display.w1(56),resizeMode:'stretch'}} source={require("../img/folder/folder.png")}/>
                </View>
                <View style={[styles.line,styles.centerView, {marginTop:Display.w1(4)}]}>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={2}  style={styles.fontDeep12}>{data.title}</TextView>
                </View>
            </TouchableOpacity>
        );
    }

}

export default FolderListItemFlder;
