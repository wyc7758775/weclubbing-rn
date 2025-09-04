/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {Image, PixelRatio, TouchableOpacity, View} from "react-native";
import util from "../core/util";
import Display from '../core/Display';
import api from "../core/api";
import press from "../core/press";
import styles from "../core/styles";
import NewsUtil from "./NewsUtil";
import ImageCache from "../component/ImageCache";
import WrapComponent from "../component/wrap-component/WrapComponent";

//动态单图的高宽自动缩放组件，默认尺寸是设计的尺寸，如果是动态列表使用可以不传规格，单单传source进来就行。
class NewsImageScale extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state={
            iWidth:0,
            iHeight:NewsUtil.ex_singleImageHeight,
        }
        this.getSizeOfImage();
    }

    //默认是设计的规范
    static defaultProps = {
        source:"",
        borderRadius:0,
        defaultWidth:Display.w1(101),
        defaultHeight:Display.w1(101),
        maxWidth:Display.w1(311),
        minWidth:Display.w1(101),
        imageWidth:Display.w1(0),
        fixedHeight:NewsUtil.ex_singleImageHeight,
        onPress:null,
        is3D:false,
        bOpenPicture:true,
        resizeMode:'cover',
        image:null,  //封面图
    };

    props : {
        source:any,
        borderRadius:PropTypes.number,
        defaultWidth:PropTypes.number,
        defaultHeight:PropTypes.number,
        maxWidth:PropTypes.number,
        minWidth:PropTypes.number,
        imageWidth:PropTypes.number,
        fixedHeight:PropTypes.number,
        onPress:PropTypes.func,
        is3D:PropTypes.bool,
        bOpenPicture:PropTypes.bool,
        resizeMode:PropTypes.string,
        image:PropTypes.string,
    };


    componentDidMount(){
    }

    getSizeOfImage =()=>{
        if(this.props.source){
            var source = this.props.source
            if (this.props.image) {
                source = this.props.image;
            }
            if (util.isVideo(source)) {
                source = util.videoShotImg(source);
            }
            try {
                //获取图片高宽，计算图片缩放值
                Image.getSize(util.resizeImg(source,16), (width, height) => {
                    let iw = this.state.iHeight;
                    let ih = this.state.iHeight;
                    if(width && height){
                        iw = ih * width / height
                        if (iw > this.props.maxWidth) {
                            iw = this.props.maxWidth;
                        }
                        if(iw< this.props.minWidth){
                            iw = this.props.minWidth;
                        }
                        if (this.props.imageWidth > 0 && iw > this.props.imageWidth) {
                            iw = this.props.imageWidth;
                        }
                        this.setState({iWidth:iw,iHeight:ih});
                    }else{
                        this.setState({iWidth:this.props.defaultWidth,iHeight:this.props.defaultHeight});
                    }

                },(error)=>{
                    var e = error;
                    this.setState({iWidth:this.props.defaultWidth,iHeight:this.props.defaultHeight});
                })
            }catch (e) {

            }

        }
    }

    render() {
        let source = '';
        if(this.props.source){
            if (util.isVideo(this.props.source)) {
                if (this.props.image) {
                    source = api.toSource(this.props.image);
                }else {
                    var videoShot = util.videoShotImg(this.props.source)
                    source = api.toSource(videoShot);
                }
            }else if (util.isImage(this.props.source)) {
                if (this.props.image) {
                    source = api.toSource(this.props.image);
                }else {
                    source = api.toSource(this.props.source);
                }
            }
        }

        let renderView = <View style={{width:this.state.iWidth,height:this.props.fixedHeight}}>
            {
                this.state.iWidth ?
                    <ImageCache source={source} resizeMode={this.props.resizeMode} width={this.state.iWidth} height={this.props.fixedHeight}  borderRadius={this.props.borderRadius}></ImageCache>:null
            }
            {/*<Image resizeMethod={'auto'} source={source} style={{borderRadius:this.props.borderRadius,width:this.state.iWidth,height:this.props.fixedHeight, resizeMode:this.props.resizeMode}}></Image>*/}
            {
                util.isVideo(this.props.source) && this.state.iWidth ?
                    <View style={[styles.absolute, styles.centerView, {width:this.state.iWidth, height:this.props.fixedHeight}]}>
                        <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require("../img/merchant/videoDefault.png")}></Image>
                    </View>
                    :null
            }
            {
                this.props.is3D && this.state.iWidth ?
                    <View style={[styles.absolute, styles.centerView, {width:this.state.iWidth, height:this.props.fixedHeight}]}>
                        <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("./newItem/icon/icon_panorama.png")}></Image>
                    </View>
                    :null
            }
        </View>

        if (!this.props.bOpenPicture) {
            return renderView;
        }

        return (
            <TouchableOpacity style={{width:this.state.iWidth,height:this.state.iHeight}} onPress={press.onPress(this.props.onPress)} activeOpacity={1}>
                {renderView}
            </TouchableOpacity>
        );
    }
}
export default WrapComponent(NewsImageScale);
