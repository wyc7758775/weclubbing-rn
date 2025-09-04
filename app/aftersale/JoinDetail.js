import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {View, ListView, Image, RefreshControl, TouchableOpacity, Dimensions, DeviceEventEmitter} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import util from '../core/util';
import Display from "../core/Display";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import Toast from "react-native-root-toast";
import JoinDetailsListItem from "./JoinDetailsListItem";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import ImageCache from '../component/ImageCache';
const screenW = Dimensions.get('window').width;
import { operationHandle, getQuestionDetail } from './ServiceCore/api'
import AliyunVideo from '../component/AliyunVideoLive';
import ShareModule from "../component/shareModule"
import FitImage from "../FitImage";

/**
 * 问题类型详情
 * author wyc
 * date 2020-12-20 10:23:50
 */
class JoinDetail extends NavView {
    // 初始化定义
    constructor(props) {
        super(props)
        const navProps = this.props.navigation.state.params
        const detailData = navProps.data
        this.type = 0;
        this.currentVideoNumber = 0
        if (navProps && navProps.type) {
            this.type = navProps.type;
        }
        const title = navProps.title || '查看解决方案'
        this.state = {
            detailData: null,
            status: 'init',
            id: detailData.id,
            type: this.type,
            detail: [],
            checkbox: false,
            isYesShow: 0,
            isNoShow: false,
            headerTitle: title,
            shareRewardShow: false,
            videoHeight:screenW,
        }
        this.isImageUrl = true // 默认是图片
        this.screenH = Dimensions.get('window').height - Display.w1(90);
    }
    componentDidMount() {
        this.apiGetDetail()
    }
    componentWillUnmount() {
        this.pauseVideo()
    }
    pauseVideo = () => {
        for(let i =0; i< this.currentVideoNumber; i++) {
            if (this[`video${i}`]) {
                this[`video${i}`].pause()
            }
        }

    }
    apiGetDetail = () => {
        this.setState({ status: 'loading' })
        let params = {
            userId: api.d.user.id,
            id: this.state.id
        }
        console.log(params)
        getQuestionDetail(params, (status, resultCode, message, data) => {
            console.log('详情', data)
            this.setState({
                detailData: data,
                isYesShow: data.userOptions.status
            })
        })
    }
    onClick = (isChecked) => {
        const { detailData } = this.state
        if (detailData.userOptions.status === '0') {
            const params = {
                questionId: detailData.id,
                operation: isChecked ? "2" : "1",
                userId: api.d.user.id
            }
            operationHandle(params, () => {
                this.setState({
                    isYesShow: isChecked ? "2" : "1",
                })
            })
        } else {
            Toast.show("不能重复选择", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
        }
    }
    /*
    *  先从图片中拿取封面图，如果没有就从视频封面中获取
    * */
    getShareImage = () => {
        const {  detailData } = this.state
        let imageUrl = ''
        let infoContent = '';
        if (!detailData || !detailData.sources) return
        detailData.sources.map(item => {
            if (item.type === 'text') {
                infoContent = item.source
            } else if (item.type === 'image') {
                imageUrl = item.source
            }
        })
        if (!imageUrl) {
            detailData.sources.map(item => {
                if (item.type === 'video') {
                    imageUrl = item.cover
                }
            })
        }
        return imageUrl
    }

    onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    renderContentView = () => {
        let { isYesShow } = this.state
        return (
            <View onLayout={this.onLayout} style={{flex:1}}>
                <View style={[{borderRadius:16}]}>
                    {this.contentVideoView()}
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={[styles.line, styles.centerView, {padding: Display.w1(16) }]}>
                        <TextView style={[styles.fontTitle18, { color: '#323232' }]}>{this.state.headerTitle}</TextView>
                    </View>
                    <View style={[{
                        paddingTop:Display.w1(16),
                        paddingBottom:Display.w1(16),
                        marginLeft:Display.w1(16),
                        marginRight:Display.w1(16),
                        backgroundColor:'#ffffff' ,
                        borderRadius:16}]}>
                        {this.contentTextView()}
                    </View>
                    {/*<Divider backgroundColor={"#E5E5E5"} height={Display.w1(1)} key={"line2"} />*/}

                    <View style={[styles.line, styles.centerView, { height: Display.w1(41), paddingBottom: Display.w1(10), paddingTop: Display.w1(10) }]}>
                        <TextView style={{ backgroundColor: "#EEEEEE", height: Display.w1(1), width: Display.w1(60), marginLeft: Display.w1(15) }} />
                        <TextView style={[styles.fontNomal14, styles.centerView, { marginLeft: Display.w1(15), marginRight: Display.w1(15) }]}>以上解决方案是否解决了您的问题</TextView>
                        <TextView style={{ backgroundColor: "#EEEEEE", height: Display.w1(1), width: Display.w1(60), marginRight: Display.w1(15) }} />
                    </View>
                    <View style={[styles.line, styles.flex, { height: Display.w1(44), marginBottom: Display.w1(10), marginTop: Display.w1(10) }]}>
                        <TouchableOpacity onPress={press.onPress(() => { this.onClick(false) })}>
                            <View style={[styles.centerView, { width: screenW / 2, height: Display.w1(44) }]}>
                                <TextView style={[styles.fontSize14, isYesShow == "1" ? styles.fontBlue : styles.nomalFontColor, styles.centerView, { marginLeft: Display.w1(30) }]}>解决了</TextView>
                                <Image style={[styles.absolute, {resizeMode:'contain', height: Display.w1(44), width: Display.w1(120) }]}
                                    source={isYesShow === "1" ? require('../img/aftersale/yes_select.png') : require('../img/aftersale/yes.png')} />
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={press.onPress(() => { this.onClick(true) })}>
                            <View style={[styles.centerView, { width: screenW / 2, height: Display.w1(44) }]}>
                                <TextView style={[styles.fontSize14, styles.nomalFontColor, styles.centerView, { marginLeft: Display.w1(30) }]}>没解决</TextView>
                                <Image style={[styles.absolute, { resizeMode:'contain', height: Display.w1(44), width: Display.w1(120) }]}
                                    source={isYesShow === "2" ? require('../img/aftersale/no_select.png') : require('../img/aftersale/no.png')} />
                            </View>
                        </TouchableOpacity>
                    </View>


                </ScrollView>
                { this.warnView()}
            </View>
        )
    }
    warnView = () => {
        const { isYesShow } = this.state
        if (isYesShow === '2') {
            return (
                <View
                    style={[{
                        width: constant.WINDOW.width,
                        height: Display.w1(60)
                    }]}>
                    <Divider backgroundColor={"#eeeeee"} height={Display.w1(1)} key={"line3"} />
                    <View style={[styles.container, styles.middle, { width: screenW, height: Display.w1(50) }]}>
                        <TouchableOpacity onPress={() => { this.openView("FeedbackAdd", { type: this.state.type }) }}>
                            <TextView style={[styles.fontBlueMin14, { paddingTop: Display.w1(15) }]}>找不到解决方法？意见反馈</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            )
        }
    }
    contentTextView = () => {
        const { detailData } = this.state
        if (detailData && detailData.sources) {
            return (
                <View>
                    {
                        detailData.sources.map((item, index) => {
                            if (item.type === 'text') {
                                return this.textView(item.source, index)
                            }
                        })
                    }
                </View>
            )
        }
    }

    contentVideoView = () => {
        const { detailData } = this.state
        if (detailData && detailData.sources) {
            return (
                <View>
                    {
                        detailData.sources.map((item, index) => {
                            if (item.type === 'image') {
                                return this.pictureView(item.source, index)
                            } else if (item.type === 'video'){
                                this.currentVideoNumber++
                                return this.videoView(item, index)
                            }
                        })
                    }
                </View>
            )
        }
    }
    videoView = (data, index) => {
        return (
            <View style={[styles.centerView]}>
                {/*<VideoModule*/}
                {/*    source={data.source} image={data.cover}*/}
                {/*/>*/}
                <AliyunVideo btnFullScreen={this.btnFullScreen} showTimeLine={true} ref={ref => {
                    this.videoRef = ref;
                }} source={api.toSource(data.source)} repeat={true} width={screenW}
                             height={this.state.videoHeight} timeLineBottom={Display.w1(30)}/>
            </View>

        )
    }
    pictureView = (data, index) => {
        return (
            <TouchableOpacity onPress={()=>{
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MediaPageView', options:{list:[data], index:0}});

            }} key={index} style={[styles.centerView, { margin: Display.w1(16), borderRadius: Display.w1(8), overflow: 'hidden' }]}>
                <FitImage width={Display.w1(343)} source={data} />
            </TouchableOpacity>
        )
    }
    textView = (data, index) => {
        return (
            <TextView key={index} style={[styles.fontNomal14, { lineHeight: 18, color: '#323232', paddingHorizontal: Display.w1(16) }]}>{data}</TextView>
        )
    }

    btnFullScreen = ()=>{
        if(this.state.videoHeight == screenW){
            this.setState({videoHeight:this.screenH})
        }else{
            this.setState({videoHeight:screenW})
        }

    }
    shareImgView = () => {
        const imageUrl = this.getShareImage()
        if (imageUrl) {
            return (
                <TouchableOpacity onPress={() => {this.setState({shareRewardShow: true})}}>
                    {/* { TODO:找不到这个图片了，以后再说 } */}
                    {/*<TextView style={{fontSize: 16, paddingRight: Display.w1(16)}}>*/}
                    {/*    分享*/}
                    {/*</TextView>*/}
                    <Image style={{tintColor:'#525252',width:Display.w1(32),height:Display.w1(32),marginRight:Display.w1(8)}} source={require('../img/merchant/shareBlock.png')}></Image>
                </TouchableOpacity>
            )
        } else {
            return (
                <View />
            )
        }
    }
    shareView = () => {
        const { detailData, shareRewardShow, headerTitle } = this.state
        if (!detailData) {
            return
        }
        const title = headerTitle
        let infoContent = '暂无'
        const imageUrl = this.getShareImage()
        if (!imageUrl) {
            return
        }
        return (
            <ShareModule
                titleString={title}
                descriptionString={infoContent}
                imgUrl={imageUrl}
                isShow={shareRewardShow}
                type={'helpCancer'}
                tempHiddenGround={true}
                data={{
                    pageId: this.state.id
                }}
                bottomArray={['微信', '朋友圈', '链接']}
                cancle={() =>  this.setState({ shareRewardShow: false })}/>
        )
    }
    render() {
        const { headerTitle } = this.state
        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={headerTitle} rightView={this.shareImgView()}/>
                <MultiView status={true} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
                { this.shareView() }
            </View>
        )
    }
}
export default JoinDetail
