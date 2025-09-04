"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {NativeModules, PermissionsAndroid, PixelRatio, View} from 'react-native';
import constant from "../core/constant";
import ButtonImage from "./ButtonImage";
import ImageViewer from "react-native-image-zoom-viewer";
import * as operaFile from "../huanxinim/operaFile";
import util from "../core/util";

/**
 * 图片预览组件
 */
class ImagesViewer extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.dv = null;
        this.index = this.props.index;
    }

    static defaultProps = {
        list:null,
        index:0,
        onPress:null,
        width: constant.WINDOW.width,
        height: constant.WINDOW.height,
        backgroundColor:'#000000',
        autoPlayEnable:false,
        showDelete:false,
        onDelete:null,
        watermark:false,
    }

    props : {

        list:any,
        index:PropTypes.number,
        onPress:PropTypes.func,
        width: PropTypes.number,
        height: PropTypes.number,
        backgroundColor:any,
        autoPlayEnable:PropTypes.bool,
        showDelete:PropTypes.bool,
        onDelete:PropTypes.func,
        watermark:PropTypes.bool,
    };
    list = () => {
        var list = this.props.list;
        return list ? list : [];
    };

    onDelete = () =>{
        if(this.props.onDelete){
            this.props.onDelete(this.index);
        }
    };


    render() {
        var list = this.list();
        var length = list.length;
        let images = [];
        let originImages = [];
        for (var i = 0; i < length; i++) {
            let item = list[i];
            let url = item;
            let pixelRatio = PixelRatio.get();
            let w = constant.WINDOW.width*pixelRatio;
            if(this.props.watermark){
                url = item + (item.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/format,jpg/quality,q_100/watermark,image_d2F0ZXJtYXJrLnBuZz94LW9zcy1wcm9jZXNzPWltYWdlL3Jlc2l6ZSxQXzM1DQoNCg==,t_90,g_sw,x_10,y_10";
            }else{
                url = item + (item.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/format,jpg/quality,q_100";
            }
            images.push({url:url});
            originImages.push(item)
        }
        if(length > 0){
            var views = [];
            views.push(
                <ImageViewer
                    saveToLocalByLongPress={false}
                    onClick={this.props.onPress}
                    key={'view_pager'}
                    imageUrls={images}
                    index={this.props.index}
                    onChange={(index)=>{
                        this.index = index;
                    }}
                >
                </ImageViewer>
            );
            views.push(
                <View key="download" style={{position:'absolute',right:16,bottom:16}}>
                    <ButtonImage imageWidth={28} imageHeight={28} image={require("../img/download.png")} onPress={()=>{
                        if(originImages[this.index]){
                            operaFile.downLoadFileSaveCameraRoll(originImages[this.index],(status)=>{
                            })
                        }
                    }}/>
                </View>
            );
            if(this.props.showDelete && this.props.onDelete){
                views.push(
                    <View key="remove" style={{position:'absolute',right:16,top:16}}>
                        <ButtonImage imageWidth={28} imageHeight={28} image={require("../img/bgDelete.png")} onPress={this.onDelete} />
                    </View>
                );
            }
            return (
                views
            );
        } else {
            return null;
        }
    }

}
export default ImagesViewer;
