/**
 *
 */
import React, { PureComponent } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    PixelRatio,
    Image,
    Platform
} from "react-native";
import util from "../core/util";
import WrapComponent from "./wrap-component/WrapComponent";
class ImageCache extends PureComponent {

    constructor(props) {

        super(props);
        this.state = {
            loadStatus: 'loading'
        }
    }

    static defaultProps = {
        width: 100,
        height: 100,
        borderWidth:0,
        borderColor:'#fff',
        borderRadius: 0,
        borderTopRight: 0,
        borderBottomLeft: 0,
        borderBottomRight: 0,
        borderTopLeft: 0,
        resizeMode: 'cover',
        resizeMethod: 'resize',
        positionKey: 0,
        thumbnailRatio: 1,
        watermark: false,
        onErrorDefault: null,
        quality: 90,
        onFinish: null,
    }

    props: {
        width: PropTypes.number,
        height: PropTypes.number,
        borderWidth: any,
        borderColor: any,
        borderRadius: PropTypes.number,
        borderTopRight: PropTypes.number,
        borderBottomLeft: PropTypes.number,
        borderBottomRight: PropTypes.number,
        borderTopLeft: PropTypes.number,
        resizeMode: any,
        resizeMethod: any,
        positionKey: PropTypes.number,
        thumbnailRatio: PropTypes.number,
        watermark: PropTypes.bool,
        onErrorDefault: PropTypes.func,
        quality: PropTypes.number,
        onFinish: PropTypes.func,
    };

    componentDidMount(): void {

        //缓存到本地
        // if (this.props.source != null && this.props.source != undefined) {
        //     let source = null;
        //     if (this.props.source.uri) {
        //         source = this.props.source.uri;
        //         if (this.uriCache) {
        //             source = this.uriCache(source);
        //         }
        //     } else {
        //         source = this.props.source;
        //     }
        //     Image.prefetch(source);
        // }
    }

    onLoadImageFinish = (e) => {
        this.setState({ loadStatus: "finish" });
        if (this.props.onFinish) {
            this.props.onFinish();
        }
    };

    onError = () => {
        if (this.props.onErrorDefault) {
            this.setState({ bLoadError: true, loadStatus: "finish" });
        }
    }

    uriCache = (uri) => {
        var ur = uri;
        //判断是否是字符串
        if ((typeof ur == 'string') && (ur.constructor == String)) {
            //计算宽度
            let pixelRatio = PixelRatio.get();
            var wi = this.props.width * pixelRatio;
            var w = util.integer(wi * this.props.thumbnailRatio);
            if (this.props.watermark) {
                ur = ur + (ur.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/resize,w_" + w + "/watermark,image_d2F0ZXJtYXJrLnBuZz94LW9zcy1wcm9jZXNzPWltYWdlL3Jlc2l6ZSxQXzM1DQoNCg==,t_90,g_sw,x_10,y_10";
            } else {
                if (Platform.OS === 'android') {
                    ur = ur + (ur.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/resize,w_" + w + "/quality,q_" + this.props.quality + "/format,webp/interlace,1";
                } else {
                    ur = ur + (ur.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/resize,w_" + w + "/quality,q_" + this.props.quality + "/format,jpg/interlace,1";
                }
            }
        }
        return ur;
    }

    render() {
        let styles = {};
        let w = this.props.width;
        let h = this.props.height;
        if (this.props.borderTopLeft > 0 || this.props.borderBottomRight > 0 || this.props.borderBottomLeft > 0 || this.props.borderTopRight > 0) {
            styles = {
                width: w, height: h,
                borderBottomRightRadius: this.props.borderBottomRight,
                borderBottomLeftRadius: this.props.borderBottomLeft,
                borderTopRightRadius: this.props.borderTopRight,
                borderTopLeftRadius: this.props.borderTopLeft
            }
        } else {
            styles = {
                width: w, height: h,
                borderRadius: this.props.borderRadius,
            };
        }

        let source = null;
        if (this.props.source != null && this.props.source != undefined) {
            if (this.props.source.uri) {
                source = this.props.source.uri;
                if (this.uriCache) {
                    source = this.uriCache(source);
                }
            } else {
                source = this.props.source;
            }
        } else {
            source = "https://oss.vicpalm.com/defaultNoPic.jpg";
        }
        // var imageMode = FastImage.resizeMode.cover;
        // if(this.props.resizeMode == "contain"){
        //     imageMode = FastImage.resizeMode.contain;
        // }else if(this.props.resizeMode == "stretch"){
        //     imageMode = FastImage.resizeMode.stretch;
        // }else if(this.props.resizeMode == "center"){
        //     imageMode = FastImage.resizeMode.center;
        // }

        if (this.state.bLoadError) {
            source = "https://oss.vicpalm.com/defaultNoPic.jpg";
        }
        let img = null;
        if (source && typeof source == 'string') {
            img = <Image
                resizeMethod={this.props.resizeMethod}
                resizeMode={this.props.resizeMode}
                style={styles}
                source={{ uri: source }}
                onLoad={this.onLoadImageFinish}
                onLoadEnd={this.props.onLoadEnd}
                onError={this.onError}
            >
            </Image>
        }
        const view = <View style={[styles, { backgroundColor: this.state.loadStatus && this.state.loadStatus == "finish" ? "#ffffff00" : "#eeeeee", width: w + 2 * this.props.borderWidth, height: h + 2 * this.props.borderWidth, borderWidth:this.props.borderWidth, borderColor:this.props.borderColor}]}>
            {img}
        </View>;
        return (
            view
        );
    };

    // render() {
    //     return (
    //         <MultiView
    //             width={this.props.width}
    //             height={this.props.height}
    //             status={this.state.status}
    //             borderRadius={this.props.borderRadius}
    //             renderContentView={this.renderContentView}
    //             loadingHint=""/>
    //     );
    // }
}
export default WrapComponent(ImageCache);
