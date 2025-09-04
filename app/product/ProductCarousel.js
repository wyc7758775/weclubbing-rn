/**
 *
 */
import React, {PureComponent} from 'react';
import {Dimensions, Image, TouchableOpacity, View} from "react-native";
import Display from "../core/Display";
import styles from "../core/styles";
import util from "../core/util";
import MediaView from "../component/MediaView";
import api from "../core/api";
import Swiper from "react-native-swiper"
import AliyunVideo from "../component/AliyunVideoLive";
import press from "../core/press";
import TextView from "../component/TextView";

/**
 * 商品详情的轮播图
 */
const screenW = Dimensions.get('screen').width;

class ProductCarousel extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            curSwiperIndex:1,
            showVideo:true,
        }
    }

    componentDidUpdate(prevProps, prevState) {
        if(this.swiperRef){
            this.swiperRef.scrollBy(0,false);
        }
    }

    componentDidMount(){
    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    onSwiperIndexChanged = (index) => {
        this.setState({curSwiperIndex: index + 1});
    }

    btnShowVideo = (showVideo) => {
        this.setState({showVideo: showVideo})
    }

    //提供到详情那里调用
    pause = () =>{
        if (this.videoRef) {
            this.videoRef.pause();
        }
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        var swiperList = [];
        if (data && data.fileJson) {
            var file = null;
            try {
                file = JSON.parse(data.fileJson)
                swiperList = file.illustration;
            } catch (e) {
            }

        }
        var video = null;
        var videos = [];
        if (swiperList && swiperList.length > 0 && util.isVideo(swiperList[swiperList.length - 1])) {
            video = swiperList[swiperList.length - 1]
            swiperList.splice(swiperList.length - 1, 1)
            videos.push(video);
        }
        var swiperViewList = [];
        if (swiperList) {
            for (var i = 0; i < swiperList.length; i++) {
                if (i >= 10) {
                    break;
                }
                var item =  <MediaView key={i} borderWidth={0} width={screenW} thumbnailRatio={1.2} height={screenW} index={i}
                                       source={api.toSource(swiperList[i])} list={swiperList} showPoster={true} paused={false}
                                       repeat={true}/>
                swiperViewList.push(item);
            }
        }

        var bShowVideo = false;
        var curMediaLength = swiperViewList.length;
        var curSwiperIndex = this.state.curSwiperIndex;
        if (this.state.showVideo && video) {
            bShowVideo = true;
            curMediaLength = 1;
            curSwiperIndex = 1;
        }
        return (
            <React.Fragment>
                {
                    swiperViewList.length > 0 && !bShowVideo ?
                        <View
                            style = {{
                                width: screenW,
                                height: screenW
                            }}>
                            <Swiper
                                ref={(ref) => { this.swiperRef = ref; }}
                                autoplay={true}
                                autoplayTimeout={3.5}
                                showsPagination={false}
                                index={0}
                                horizontal={true}
                                key={swiperViewList.length}
                                onIndexChanged={this.onSwiperIndexChanged}
                                loop={true}>
                                {
                                    swiperViewList
                                }
                            </Swiper>
                        </View>
                        :
                        <AliyunVideo showTimeLine={true} ref={ref => {
                            this.videoRef = ref;
                        }} source={api.toSource(video)} repeat={true} width={screenW}
                                     height={screenW + Display.w1(10)} timeLineBottom={Display.w1(30)}/>
                }
                <Image resizeMode={"stretch"} source={require("../img/merchant/hyitemUp.png")}
                       style={[styles.absolute, {
                           top: 0,
                           borderRadius: 8,
                           width: screenW,
                           height: Display.w1(80)
                       }]}></Image>
                {
                    video ?
                        <View style={[styles.line, styles.centerView, styles.absolute, {
                            bottom: Display.w1(12),
                            width: screenW,
                            height: Display.w1(20)
                        }]}>
                            <TouchableOpacity style={[styles.centerView, {
                                width: Display.w1(36),
                                height: Display.w1(20),
                                borderWidth: this.state.showVideo ? 0 : 0.2,
                                borderColor: '#cfcfcf',
                                borderRadius: Display.w1(10),
                                backgroundColor: this.state.showVideo ? global_mainColor.mainColor : '#ffffff'
                            }]}
                                              onPress={press.onPress(this.btnShowVideo, true)}>
                                <TextView style={{
                                    fontSize: 12,
                                    color: this.state.showVideo ? '#ffffff' : '#323232'
                                }}>视频</TextView>
                            </TouchableOpacity>
                            <View style={{width: Display.w1(30)}}/>
                            <TouchableOpacity style={[styles.centerView, {
                                width: Display.w1(36),
                                height: Display.w1(20),
                                borderWidth: !this.state.showVideo ? 0 : 0.2,
                                borderColor: '#cfcfcf',
                                borderRadius: Display.w1(10),
                                backgroundColor: this.state.showVideo ? '#ffffff' : global_mainColor.mainColor
                            }]}
                                              onPress={press.onPress(this.btnShowVideo, false)}>
                                <TextView style={{
                                    fontSize: 12,
                                    color: this.state.showVideo ? '#323232' : '#ffffff'
                                }}>图片</TextView>
                            </TouchableOpacity>
                        </View>
                        : null
                }
                <View style={[styles.absolute, styles.centerView, {
                    bottom: Display.w1(12),
                    right: Display.w1(10),
                    width: Display.w1(36),
                    height: Display.w1(20),
                    borderRadius: Display.w1(15),
                    opacity: 0.5,
                    backgroundColor: "#323232"
                }]}>
                    <TextView
                        style={{fontSize: 10, color: '#fff'}}>{curSwiperIndex + '/' + curMediaLength}</TextView>
                </View>
            </React.Fragment>
        );
    }
}

export default ProductCarousel;
