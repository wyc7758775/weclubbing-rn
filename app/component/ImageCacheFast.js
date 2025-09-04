/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    Image,
    PanResponder,
    View,
} from "react-native";

import MultiView from "./multiview";
import Cache from "./Cache";
import Display from "../core/Display";
import util from "../core/util";
import constant from "../core/constant";
import FastImage from 'react-native-fast-image';

class ImageCacheFast extends Component<{}> {

    constructor(props) {

        super(props);


        if(this.props.zoomable){
            this._pan = PanResponder.create({
                onStartShouldSetPanResponder: this.onStartShouldSetPanResponder,
                onStartShouldSetPanResponderCapture: this.onStartShouldSetPanResponderCapture,
                onMoveShouldSetPanResponder: this.onMoveShouldSetPanResponder,
                onMoveShouldSetPanResponderCapture: this.onMoveShouldSetPanResponderCapture,

                onPanResponderMove: this.onPanResponderMove,
                onPanResponderGrant: this.onPanResponderGrant,
                onPanResponderRelease: this.onPanResponderEnd,
                // onPanResponderTerminate: this.onPanResponderEnd,
                onPanResponderStart: this.onPanResponderStart,
            });
        }
    }

    static defaultProps = {
        width:100,
        height:100,
        borderRadius:2,
        borderTopRight:0,
        borderBottomLeft:0,
        borderBottomRight:0,
        borderTopLeft:0,
        resizeMode:'cover',
        zoomable:false,
        zoomableOnPress:null,
        zoomableOnPrevious:null,
        zoomableOnNext:null,
        positionKey:0,
        thumbnailRatio:1,
        watermark:false,
        source:null,
    }

    props : {
        width:PropTypes.number,
        height:PropTypes.number,
        borderRadius:PropTypes.number,
        borderTopRight:PropTypes.number,
        borderBottomLeft:PropTypes.number,
        borderBottomRight:PropTypes.number,
        borderTopLeft:PropTypes.number,
        resizeMode:any,
        zoomable:PropTypes.bool,
        zoomableOnPress:PropTypes.func,
        zoomableOnPrevious:PropTypes.func,
        zoomableOnNext:PropTypes.func,
        positionKey:PropTypes.number,
        thumbnailRatio:PropTypes.number,
        watermark:PropTypes.bool,
        source:any,
    };

    uriCache = (uri) =>{
        var ur = uri;

        if(this.cacheKey == 'cache'){
            var w = util.integer(constant.WINDOW.width * this.props.thumbnailRatio);
            var h = util.integer(constant.WINDOW.height * this.props.thumbnailRatio);
            if(this.props.watermark){
                ur = ur + (ur.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/resize,h_"  + h + ",w_" + w + "/watermark,image_d2F0ZXJtYXJrLnBuZz94LW9zcy1wcm9jZXNzPWltYWdlL3Jlc2l6ZSxQXzM1DQoNCg==,t_90,g_sw,x_10,y_10";
            } else {
                ur = ur + (ur.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/resize,w_" + w + ",h_"  + h;
            }
        } else if(this.props.watermark){
            ur = ur + (ur.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/resize,w_1500/watermark,image_d2F0ZXJtYXJrLnBuZz94LW9zcy1wcm9jZXNzPWltYWdlL3Jlc2l6ZSxQXzM1DQoNCg==,t_90,g_sw,x_10,y_10";
        }
        return ur;
    }

    renderContentView = () => {

        let borderRadius = this.props.borderRadius;
        let styles = {};

        if(this.props.borderTopLeft>0 || this.props.borderBottomRight>0 || this.props.borderBottomLeft>0 || this.props.borderTopRight>0){
            styles = {
                width:this.props.width, height:this.props.height,
                borderTopLeftRadius:this.props.borderTopLeft,
                borderBottomRightRadius:this.props.borderBottomRight,
                borderBottomLeftRadius:this.props.borderBottomLeft,
                borderTopRightRadius:this.props.borderTopRight,
            };
        }else{
            styles = {
                width:this.props.width, height:this.props.height,
                borderRadius:this.props.borderRadius,
            };
        }


        let source = "";
        if(this.props.source !=null && this.props.source !=undefined){
            if(this.props.source.uri){
                source = this.props.source.uri;
            }else {
                source = this.props.source;
            }
        }
        let img = <FastImage
            style={styles}
            source={{
                defaultSource:{},
                uri:source,
                headers: {Authorization: 'someAuthToken'},
                priority: FastImage.priority.normal,
            }}
            resizeMode={FastImage.resizeMode.cover}
        />;

        let view = null;

        if(this.props.zoomable){
            view =  <View {...this._pan.panHandlers} style={{left:0, top:0, width:this.props.width,height:this.props.height,backgroundColor:"#000000"}}>
                <View style={{position:'absolute',overflow: 'hidden'}}>
                    {img}
                </View>
            </View>;
        } else {
            view = img;
        }
        return (
            view
        );

    };

    render() {
        return (
            <MultiView
                width={this.props.width}
                height={this.props.height}
                borderRadius={this.props.borderRadius}
                renderContentView={this.renderContentView}
                loadingHint=""/>
        );
    }

}
export default ImageCacheFast;