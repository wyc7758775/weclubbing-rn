import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import Display from "../../core/Display";
import ImageCache from "../../component/ImageCache";
import FitImage from "../../FitImage";
import styles from "../../core/styles";
import util from "../../core/util";

class VideoModule extends NavView{

    constructor(props) {
        super(props);

        this.state = {
            convertSource:null,
        }
    }

    static defaultProps = {
        source:null,
        image:null,     //封面图
    };

    props : {
        source:any,
        image:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }



    render() {
        if (!this.props.source) {
            return null;
        }

        var videoWidth = Display.w1(343)
        var videoHeight = Math.floor(videoWidth * 9 / 16)

        return(
            <View>
                <TouchableOpacity onPress={press.onPress(()=>{ this.openView('AliyunPlayView', {url:this.props.source,downLoadVideo:true});})} activeOpacity={1}>
                    {
                        this.props.image ?
                            <View>
                                <FitImage source={this.props.image} width={Display.w1(343)}/>
                                <View style={[styles.center,styles.middle,styles.absolute,{width:'100%', height:'100%'}]}>
                                    <Image style={{width:Display.w1(60),height:Display.w1(60)}} source={require("../../img/merchant/videoDefault.png")}></Image>
                                </View>
                            </View>
                            :
                            <View>
                                <ImageCache width={videoWidth} height={videoHeight} source={util.videoShotImg(this.props.source)} borderRadius={0}/>
                                <View style={[styles.center,styles.middle,styles.absolute,{width:videoWidth, height:videoHeight}]}>
                                    <Image style={{width:Display.w1(60),height:Display.w1(60)}} source={require("../../img/merchant/videoDefault.png")}></Image>
                                </View>
                            </View>
                    }
                </TouchableOpacity>
            </View>
        )
    }

}

export default VideoModule;
