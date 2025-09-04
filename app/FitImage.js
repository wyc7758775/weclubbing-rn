/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {Image, PixelRatio, View} from "react-native";
import constant from "./core/constant";
import api from "./core/api";
import util from "./core/util";
import WrapComponent from "./component/wrap-component/WrapComponent";
class FitImage extends PureComponent<{}> {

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
        // this.prefetchImg();
        this.getSizeOfImage();
        this.width = constant.WINDOW.width;
        this.height = constant.WINDOW.width;
    }

    getSizeOfImage =(e)=>{
        if(this.props.source){
            //先用小质量拿到图片高宽，再设定高宽
            Image.getSize(util.resizeImg(this.props.source,16), (width, height) => {
                var h = this.props.width * height/width;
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
        var sWidth =  constant.WINDOW.width*PixelRatio.get();
        var imageHeight = this.state.iHeight*PixelRatio.get();
        if(sWidth>800){
            sWidth = 800;
        }
        return (
            <View style={{width:this.state.iWidth,height:this.state.iHeight,backgroundColor:this.state.loadEnd? "#eeeeee":"#ffffff00"}}>
                {
                    imageHeight > 4068?
                        <Image
                            source={api.toSource(util.resizeImgUnResize(this.props.source, sWidth))}
                            style={{width:this.state.iWidth,height:this.state.iHeight}}
                            onLoad={this.onLoadSuccess}
                        >
                        </Image>:
                        <Image
                            source={api.toSource(util.resizeImg(this.props.source, sWidth))}
                            style={{width:this.state.iWidth,height:this.state.iHeight}}
                            onLoad={this.onLoadSuccess}
                        />
                }
            </View>
        );
    }
}
export default WrapComponent(FitImage);
