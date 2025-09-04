/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import TextView from "./TextView";
import ImageCache from "./ImageCache";

class ActionView extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            isCover:false,
            bShow:this.props.bShow,
        };
    }

    static defaultProps = {
        padding:8,
        marginTop:6,
        image:null,
        imageWidth:32,
        imageHeight:32,
        tintColor:undefined,
        resizeMode:'contain',
        title:null,
        fontSize:16,
        fontColor:"#323232",
        onPress:null,
        onPressLong:null,
        onPressLogin:false,
        data:undefined,
        width:undefined,
        height:undefined,
        bShow:true,
    };

    props : {
        padding:PropTypes.number,
        marginTop:PropTypes.number,
        image:any,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        tintColor:any,
        resizeMode:PropTypes.string,
        title:PropTypes.string,
        fontSize:PropTypes.number,
        fontColor:any,
        onPress:PropTypes.func,
        onPressLong:PropTypes.func,
        onPressLogin:PropTypes.bool,
        data:any,
        width:PropTypes.number,
        height:PropTypes.number,
        bShow:PropTypes.bool,
    };

    render() {
        if (!this.state.bShow){
            return null;
        }

        let style = this.props.width && this.props.height ? {width:this.props.width, height:this.props.height} : styles.center;
        var image = null;
        if(this.props.image){
            var uri = this.props.image.uri;
            if(uri && (uri.startsWith('http://') || uri.startsWith('https://'))){
                image = <ImageCache key={uri} width={this.props.imageWidth} height={this.props.imageHeight} resizeMode={this.props.resizeMode} tintColor={this.props.tintColor}  source={this.props.image} />
            } else {
                image = <Image style={{width:this.props.imageWidth,height:this.props.imageHeight, resizeMode:this.props.resizeMode,tintColor:this.props.tintColor}} source={this.props.image} />
            }
        } else {
            image = <Image style={{width:this.props.imageWidth,height:this.props.imageHeight, resizeMode:this.props.resizeMode,tintColor:this.props.tintColor}} source={this.props.image} />
        }
		return (
            <TouchableOpacity  activeOpacity={0.9} onPress={press.onPressProps(this.props)} onLongPress={this.props.onPressLong} style={[style,{padding:this.props.padding}]}>
                <View style={[styles.center, styles.middle]}>
                    {image}
                    <View style={[styles.line,styles.middle,styles.center,{width:this.props.width,marginTop:this.props.marginTop}]}>
                        <TextView style={{fontSize:this.props.fontSize, color:this.props.fontColor}}>{this.props.title}</TextView>
                    </View>
                    <View style={[{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position:'absolute',
                        top:0,
                        width:this.props.imageWidth,
                        height:this.props.imageHeight,
                    }]}>
                        {
                            this.state.isCover ?
                                <View style={[{top:-8,right:-8,position:'absolute'}]}>
                                    <Image source={require('../img/mine/skillChoose.png')} style ={{width:18, height:18}}/>
                                </View>
                                :
                                null
                        }
                    </View>
                </View>
            </TouchableOpacity>
		);
    }
}
export default ActionView;
