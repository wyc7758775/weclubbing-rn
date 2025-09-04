import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import Carousel  from 'react-native-snap-carousel'
import PropTypes from 'prop-types'
import {comStyle, defaultFontColor, screenW} from "../styles/comStyle";
import MediaView from "../../component/MediaView";
import api from "../../core/api";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import AliyunVideo from "../../component/AliyunVideo"
import ImageCache from "../../component/ImageCache";
import CSwiperMask from "./CSwiperMask";

export default class CSwiper extends Component {
    constructor(props) {
        super(props)
        let {
            currentSwiperIndex = 1,
        } = this.props
        this.state = {
            currentSwiperIndex: currentSwiperIndex, // 用于显示轮播图当前的位置
        }
    }
    static defaultProps = {
        imageData: [], // *必传 图片数组
        VideoData: '', // 视频
        panoramicUrl: '', // 3D图资源
        estatePanoramicUrl: '', // 3D图封面
        currentSwiperIndex: 1, // 当前轮播图的索引值
        menusArray: [], // *必传 下面按钮数组，只有一个不显示
        absoluteTop: (screenW - Display.w1(30)), // bar距离顶部的高度
        currentStatusIndex: 'VR看房', // *必传 当前默认第一个展示的bar
        screenW: screenW,
        showTimeLine: true, // 是否显示视频control
        isShowMask: true // 是否显示下方的白色阴影
    }
    props: {
        imageData: PropTypes.array,
        VideoData: PropTypes.string,
        panoramicUrl: PropTypes.string,
        estatePanoramicUrl: PropTypes.string,
        currentSwiperIndex: PropTypes.number,
        menusArray: PropTypes.array,
        absoluteTop: PropTypes.number,
        currentStatusIndex: PropTypes.string,
        screenW: PropTypes.any,
        showTimeLine: PropTypes.bool,
        isShowMask: PropTypes.bool
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.currentSwiperIndex === this.props.currentSwiperIndex) {
            this.setState({
                currentSwiperIndex: nextProps.currentSwiperIndex,
            })
        }
        this.setState({
            currentStatusIndex: nextProps.currentStatusIndex
        })
    }

    render() {
        let { currentStatusIndex, menusArray, isShowMask } = this.props
        return (
            <React.Fragment>
                { currentStatusIndex === 'VR看房' || currentStatusIndex === '3D'? this.TreeDView(): null  }
                { currentStatusIndex === '图片'? this.ImgCarouselView(): null }
                { currentStatusIndex === '视频'? this.VideoView(): null }
                { menusArray.length > 1? this.SwitchMenusView(): null }
                { isShowMask? <CSwiperMask/>: null }
            </React.Fragment>
        )
    }
    // 1. 3D第一帧图片-可以跳转
    TreeDView = () => {
        const { estatePanoramicUrl } = this.props
        return (
            <TouchableOpacity style={{width: screenW, height: screenW}} onPress={() => this.nav3DHtml()}>
                <ImageCache width={screenW} height={screenW} onErrorDefault={true} source={api.toSource(estatePanoramicUrl)} borderRadius={0}/>
                <View
                    style={[styles.center, styles.middle, styles.absolute, {width: screenW, height: screenW, zIndex: 9}]}>
                    <Image style={curStyles.treeDImgBox} source={require("../images/360°.png")}></Image>
                </View>
            </TouchableOpacity>
        )
    }
    // 2. 图片轮播图
    ImgCarouselView = () => {
        let { imageData, absoluteTop } = this.props
        let { currentSwiperIndex } = this.state
        return (
            <View style={{width: screenW, height: screenW}}>
                <Carousel
                    ref={(c) => { this._carousel = c; }}
                    data={imageData}
                    autoplay={true}
                    renderItem={({item, index}) => {
                        let indexPage = 0
                        for (var i  = 0; i < imageData.length; i++) {
                            if (imageData[i] == item) {
                                indexPage = i
                                break
                            }
                        }
                        return (
                            <View style={comStyle.container} key={indexPage}>
                                <MediaView
                                    borderWidth={0}
                                    width={screenW}
                                    thumbnailRatio={1.2}
                                    height={screenW}
                                    index={indexPage}
                                    source={api.toSource(item)}
                                    list={imageData} showPoster={true} paused={false} repeat={true}/>
                            </View>
                        );
                    }}
                    loop={true}
                    sliderWidth={screenW}
                    sliderHeight={screenW}
                    itemWidth={screenW}
                    itemHeight={screenW}
                    activeSlideOffset={0}
                    inactiveSlideOpacity={1}
                    inactiveSlideScale={1}
                    useScrollView={true}
                    lockScrollWhileSnapping={true}
                    onSnapToItem={this.onSwiperIndexChanged}
                />
                <View style={[styles.absolute, styles.centerView, curStyles.carouselIndexBox, {top: absoluteTop}]}>
                    <TextView style={curStyles.carouselIndexFont}>{currentSwiperIndex + '/' + imageData.length}</TextView>
                </View>
            </View>
        )
    }
    // 3. 视频播放
    VideoView = () => {
        const { VideoData, getVideoRef, showTimeLine } = this.props
        return (
            <AliyunVideo
                ref={ref =>  getVideoRef(ref)}
                source={api.toSource(VideoData)}
                repeat={true}
                width={screenW}
                height={screenW}
                showTimeLine={showTimeLine}
                timeLineBottom={Display.w1(30)}/>
        )
    }
    // 4. 切换菜单
    SwitchMenusView = () => {
        const { menusArray, absoluteTop } = this.props
        return (
            <View style={[curStyles.menusBox, comStyle.flexRow, { top: absoluteTop }]}>
                {
                    menusArray.map((item, index) => {
                        return this.menusItemView(item, index)
                    })
                }
            </View>
        )
    }
    menusItemView = (item, index) => {
        let { currentStatusIndex, handleSwitchType } = this.props
        let CurrentIco =  item === '视频' && currentStatusIndex === '视频'?
            <Image style={curStyles.iconImgBox} source={require('../images/play.png')}/>:
            item === '视频' && currentStatusIndex !== '视频'?
            <Image style={curStyles.iconImgBox} source={require('../images/no-play.png')}/>: null
        return (
            <TouchableOpacity 
                onPress={() => handleSwitchType(item)} key={index} 
                style={[ comStyle.flexRow , curStyles.menusItemBox, comStyle.centerView, { backgroundColor: currentStatusIndex === item ? '#31B7F9': '#F6F7F8' }]}>
                 { CurrentIco }
                <TextView style={[curStyles.menusItemFont, comStyle.centerView, currentStatusIndex === item? curStyles.menusItemFontActive: {}]}>{ item }</TextView>
            </TouchableOpacity>
        )
    }
    // data active
    onSwiperIndexChanged = (index) => {
        this.setState({currentSwiperIndex: index + 1})
    }
    nav3DHtml = () => {
        this.props.nav3DHtml(this.state.panoramicUrl)
    }
}

const curStyles = StyleSheet.create({
    menusBox: {
        position: 'absolute',
        justifyContent: 'center',
        width: '100%',
        zIndex: 1
    },
    carouselIndexBox: {
        right: Display.w1(10),
        width:Display.w1(36),
        height:Display.w1(20),
        borderRadius:Display.w1(15),
        opacity: 0.5,
        backgroundColor:"#323232"
    },
    carouselIndexFont: {
        fontSize:10, color:'#fff'
    },
    menusItemBox: {
        // width: Display.w1(40),
        borderRadius: Display.w1(20),
        marginLeft: Display.w1(10),
        marginRight: Display.w1(10),
        height: Display.w1(20),
        paddingHorizontal: Display.w1(4)
    },
    menusItemFont: {
        fontSize: 10,
        color: defaultFontColor,
    },
    iconImgBox: {
        width: Display.w1(10),
        height: Display.w1(10)
    },
    menusItemFontActive: {
        color: '#ffffff'
    },
    treeDImgBox: {width:Display.w1(60),height:Display.w1(60)}
})
