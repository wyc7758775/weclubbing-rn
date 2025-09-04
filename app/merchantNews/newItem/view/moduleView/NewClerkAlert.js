/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
} from "react-native";
import styles from '../../../../core/styles';
import TextView from "../../../../component/TextView";
import api from "../../../../core/api";
import Display from "../../../../core/Display";
import util from "../../../../core/util";
import PopupWindow from "../../../../component/PopupWindow";
import ActionX from "../../../../component/ActionX";
import ImageCache from "../../../../component/ImageCache";

const dismissKeyboard = require('dismissKeyboard');

class NewClerkAlert extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            showAlert:this.props.bShowDefault,
        }
    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    show = () => {
        this.setState({showAlert:!this.state.showAlert})
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        let title = '';
        if (this.props.data.action && this.props.data.action == 'clerkHot') {
            title = '最热合伙人';
        }else if (this.props.data.action && this.props.data.action == 'clerkNew') {
            title = '最新合伙人';
        }

        let timeStr = '';
        let headImg = null;
        let name = "";
        let role = "";
        let merchantName = "";
        let count = 0;
        let shares = 0;
        if (this.props.data.params) {
            let params = util.jsonParse(this.props.data.params);
            headImg = params ? params.headimg : null;
            name = params.name ? params.name : "";
            role = params.position ? params.position : "";
            count = params.count ? params.count : 0;
            shares = params.shares ? params.shares : 0;
            merchantName = params.merchantName ? params.merchantName : '';
            if (params.time) {
                let newsTime = params.time;
                timeStr = util.format(newsTime, "YYYY-MM-DD");
            }
        }


        return(
            <PopupWindow visible={this.state.showAlert} mOpacity={1} backgroundColor="transparent" onClose={()=>{this.setState({showAlert:false});}}>
                <View style={[styles.centerView, {width:'100%', height:'100%', backgroundColor:'#00000080'}]}>
                    <View style={[styles.middle, {width:Display.w1(304), height:Display.w1(220), borderRadius:12, backgroundColor:'#fff'}]}>
                        <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(8)}]}>
                            <TextView style={{fontSize:16, color:'#000000', fontWeight:'500'}}>{title}</TextView>
                            <TouchableOpacity style={[styles.centerView, styles.absolute, {right:0, paddingHorizontal:Display.w1(12), height:'100%'}]} onPress={()=>{this.setState({showAlert:false});}}>
                                <ActionX stroke={'#37424d'} width={Display.w1(12)} height={Display.w1(12)}/>
                            </TouchableOpacity>
                        </View>
                        <TextView style={{fontSize:11, color:'#A0A0A0', marginTop:2}}>{timeStr}</TextView>
                        <View style={[styles.editLine, {width:Display.w1(265), height:Display.w1(96), marginTop:Display.w1(20), paddingLeft:Display.w1(16), borderWidth:1, borderRadius:12, borderColor:'#EEEEEE'}]}>
                            {
                                headImg ?
                                    <ImageCache source={api.toSource(headImg)} width={Display.w1(56)} height={Display.w1(56)} borderRadius={8}/>
                                    :<View style={{width: Display.w1(56), height: Display.w1(56), borderRadius: 8, backgroundColor:'#a0a0a0'}}/>
                            }
                            <View style={{marginLeft: Display.w1(16)}}>
                                <TextView style={{fontSize:14, color:'#37424D', width:Display.w1(150)}} numberOfLines={1}>{name}</TextView>
                                <TextView style={{fontSize: 11, color: '#A0A0A0', width:Display.w1(150), marginTop: Display.w1(6)}} numberOfLines={1}>{role}</TextView>
                                <TextView style={{fontSize: 11, color: '#A0A0A0', width:Display.w1(150), marginTop: Display.w1(6)}} numberOfLines={1}>{merchantName}</TextView>
                            </View>
                        </View>
                        <View style={[styles.line, styles.centerView, {width:'100%',marginTop:Display.w1(12)}]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'浏览次数·'+count}</TextView>
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(40)}}>{'分享次数·'+shares}</TextView>
                        </View>
                    </View>
                </View>
            </PopupWindow>
        );

    }
}

export default NewClerkAlert;
