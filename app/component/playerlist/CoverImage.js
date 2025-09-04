/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {Image, PixelRatio, View} from "react-native";
import constant from "../../core/constant";
import api from "../../core/api";
import util from "../../core/util";
import WrapComponent from "../wrap-component/WrapComponent";
import ImageCache from "../ImageCache";
class CoverImage extends PureComponent<{}> {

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
        width:constant.WINDOW.width,
        isMediaView:false,
        index:0,
        sources:[],
    };

    props : {
        source:any,
        width:PropTypes.number,
        isMediaView:any,
        index:any,
        sources:any,

    };

    componentDidMount(){
        this.getSizeOfImage();
        this.width = constant.WINDOW.width;
        this.height = constant.WINDOW.width;
    }

    getSizeOfImage =(e)=>{
        if(this.props.source){
            //先用小质量拿到图片高宽，再设定高宽
            Image.getSize(util.resizeImg(this.props.source,16), (width, height) => {
                var h = Math.floor(this.props.width * height/width);
                this.width = width;
                this.height = height;
                this.setState({iWidth:this.props.width,iHeight:h});
            },(error)=>{
                var e = error;
                this.setState({iWidth:this.props.width,iHeight:this.props.width});
            })
        }
    }

    onLoadSuccess = ()=>{
        this.setState({loadEnd:false});
    }
    render() {

        return (
            <View style={{width:this.state.iWidth,height:this.state.iHeight,backgroundColor:"#ffffff00"}}>
                <ImageCache
                    resizeMode={'cover'}
                    source={api.toSource(this.props.source)}
                    width={this.state.iWidth}
                    height={this.state.iHeight}
                    thumbnailRatio={0.5}
                    onLoad={this.onLoadSuccess}
                    quality={60}
                />
            </View>
        );
    }
}
export default WrapComponent(CoverImage);
