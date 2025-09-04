/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {Image, PixelRatio, TouchableOpacity, View} from "react-native";
import constant from "../core/constant";
import Display from "../core/Display";
import api from "../core/api";
import util from "../core/util";
import MediaView from "../component/MediaView";
import ImageCache from "../component/ImageCache"
import FastImage from "react-native-fast-image";

class IMImageView extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state={
            iWidth:constant.WINDOW.width,
            iHeight:constant.WINDOW.width,
            loadEnd:true,
        }
    }

    static defaultProps = {
        source:"",
        width:constant.WINDOW.width/3,
        height:constant.WINDOW.width/3,
        isMediaView:false,
        index:0,
        sources:[],
        maxHeight:Display.w1(300),
        maxWidth:Display.w1(160),
    };

    props : {
        source:any,
        width:PropTypes.number,
        height:PropTypes.number,
        isMediaView:any,
        index:any,
        sources:any,
        maxHeight:PropTypes.number,
        maxWidth:PropTypes.number,
    };

    componentDidMount(){
        // this.prefetchImg();
        this.getSizeOfImage();
        this.width = constant.WINDOW.width;
        this.height = constant.WINDOW.width;
    }

    getSizeOfImage =(e)=>{
        // if(this.props.source){
        //     //先用小质量拿到图片高宽，再设定高宽
        //     Image.getSize(util.resizeImg(this.props.source, 20, 20), (width, height) => {
        //         var h = this.props.width * height/width;
        //         this.width = width;
        //         this.height = height;
        //         this.setState({iWidth:width,iHeight:h});
        //     },(error)=>{
        //         var e = error;
        //         this.setState({iWidth:this.props.width,iHeight:this.props.width});
        //     })
        // }
    }

    onLoadSuccess = ()=>{
        this.setState({loadEnd:false});
    }
    render() {
        // var sWidth =  this.props.width;
        // var imageHeight = this.height / this.width * this.props.width;
        // if(imageHeight > this.props.maxHeight){
        //     imageHeight = this.props.maxHeight;
        // }else if(imageHeight<sWidth){
        //     sWidth=this.props.maxWidth;
        //     imageHeight = this.props.width;
        // }
        return (
            <View style={{width:this.props.width,height:this.props.height,backgroundColor:"#eeeeee"}}>
                <FastImage style={{width:this.props.width,height:this.props.height,borderRadius:5}} source={
                    {
                        uri:util.resizeImg(this.props.source,Display.w1(250),Display.w1(250),"fill"),
                        headers: {Authorization: 'someAuthToken'},
                        priority: FastImage.priority.high,
                        cache:FastImage.cacheControl.immutable,
                    }

                }/>
            </View>
        );
    }
}
export default IMImageView;
