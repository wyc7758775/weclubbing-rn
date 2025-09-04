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

//import AliyunPlayView from 'react-native-aliyun-playview';
import FastImage from 'react-native-fast-image';

import * as api from "../core/api";
import util from "../core/util";

import MultiView from "./multiview";
import ImageCache from "./ImageCache";
import AliyunVideo from "./AliyunVideo";
import styles from "../core/styles";
import Display from "../core/Display";

class VideoGifUri extends PureComponent {

    constructor(props) {

        super(props);
        this.state = {
            status: 'content',
            source:null,
            bPlay:this.props.bPlay,
        }
    }

    static defaultProps = {
        width: 100,
        height: 100,
        itemId:0,
        url:null,
        playFinishFunc:null,
        bPlay:false,
    }

    props: {
        width: PropTypes.number,
        height: PropTypes.number,
        url: PropTypes.string,
        itemId:PropTypes.number,
        playFinishFunc: PropTypes.func,
        bPlay: PropTypes.bool,
    };

    componentDidMount() {
        api.convert_vod_info(this.props.url, this.convertSuccess, this.convertError);
        // this.setState({status:'loading'});
    }

    componentWillUnmount() {
        this.setState = () => {
            return
        }
    }

    convertSuccess = (status, resultCode, message, data) =>{
        if(data && data.gifUri){
            Image.getSize(data.gifUri, (width, height) => {
                if (width < 1080 && height < 1080) {
                    this.setState({source:data.gifUri});
                }else {
                }
            },(error)=>{
                // console.warn('err:'+data.gifUri)
            })
        }
        // this.setState({status:'content'});
    }

    convertError =(status, resultCode, message, data) =>{
        // this.setState({source:null})
        // this.setState({status:'content'});
    }

    playVideo = (play) =>{
        if (play !== this.state.bPlay) {
            this.setState({bPlay:play});
        }
    }

    renderVideoView = () => {
        return (
            <View style={[styles.absolute]}>
                {
                    Platform.OS === 'ios' ?
                        <FastImage
                            key={this.props.itemId + ''}
                            style={{width:this.props.width,height:this.props.height}}
                            source={{
                                uri: this.state.source,
                            }}
                        />
                        :
                        <ImageCache width={this.props.width} height={this.props.height} source={this.state.source}/>
                }
            </View>
        )
    }

    render() {
        if (!this.props.url) {
            return null;
        }
        return (
            <View>
                <ImageCache thumbnailRatio={0.9} width={this.props.width} height={this.props.height} style={{ resizeMode: 'cover' }} source={util.videoShotImg(this.props.url)}/>
                {
                    this.state.source && this.state.bPlay ?
                        this.renderVideoView()
                        :
                        <View style={[styles.absolute, styles.centerView, {width:this.props.width, height:this.props.height}]}>
                            <Image style={[styles.absolute, {left:Display.w1(6), top:Display.w1(6), width:Display.w1(16), height:Display.w1(16)}]} source={require('../img/mainhome/event_play.png')}/>
                        </View>
                }
            </View>
        );

    }
}
export default VideoGifUri;
